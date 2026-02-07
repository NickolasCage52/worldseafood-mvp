import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import {
  OrderRequest,
  OrderRequestStatus,
  OrderItem,
  OrderStatusHistory,
  OrderComment,
  CartDraft,
} from '../../database/entities';
import { Product } from '../../database/entities/product.entity';
import { Customer } from '../../database/entities/customer.entity';
import { User } from '../../database/entities/user.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { AuditService } from '../audit/audit.service';

export interface CreateOrderDto {
  items: Array<{ productId: string; quantity: number; comment?: string }>;
  deliveryInfo?: { workingHours?: string; deliveryTime?: string; howToArrive?: string; notes?: string };
  comment?: string;
  idempotencyKey?: string;
}

export interface UpdateOrderStatusDto {
  status: OrderRequestStatus;
  reason?: string;
}

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(OrderRequest)
    private readonly orderRepo: Repository<OrderRequest>,
    @InjectRepository(OrderItem)
    private readonly itemRepo: Repository<OrderItem>,
    @InjectRepository(OrderStatusHistory)
    private readonly statusHistoryRepo: Repository<OrderStatusHistory>,
    @InjectRepository(OrderComment)
    private readonly commentRepo: Repository<OrderComment>,
    @InjectRepository(CartDraft)
    private readonly cartRepo: Repository<CartDraft>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    private readonly notifications: NotificationsService,
    private readonly audit: AuditService,
  ) {}

  async getCartDraft(customerId: string): Promise<CartDraft | null> {
    return this.cartRepo.findOne({ where: { customerId }, order: { updatedAt: 'DESC' } });
  }

  async saveCartDraft(
    customerId: string,
    items: Array<{ productId: string; quantity: number; comment?: string }>,
  ): Promise<CartDraft> {
    let draft = await this.cartRepo.findOne({ where: { customerId }, order: { updatedAt: 'DESC' } });
    if (!draft) {
      draft = this.cartRepo.create({ customerId, items });
    } else {
      draft.items = items;
    }
    return this.cartRepo.save(draft);
  }

  async createOrder(customer: Customer, dto: CreateOrderDto): Promise<OrderRequest> {
    if (!dto.items?.length) throw new BadRequestException('Items required');
    if (dto.idempotencyKey) {
      const existing = await this.orderRepo.findOne({
        where: { idempotencyKey: dto.idempotencyKey, customerId: customer.id },
      });
      if (existing) return existing;
    }

    const order = this.orderRepo.create({
      customerId: customer.id,
      status: OrderRequestStatus.NEW,
      deliveryInfo: dto.deliveryInfo ?? undefined,
      comment: dto.comment ?? undefined,
      idempotencyKey: dto.idempotencyKey ?? undefined,
    });
    await this.orderRepo.save(order);

    const productIds = dto.items.map((i) => i.productId);
    const products = await this.productRepo.find({ where: { id: In(productIds) } });
    const priceMap = new Map<string, number>();
    for (const p of products) {
      const pr = await this.productRepo
        .createQueryBuilder('p')
        .leftJoin('p.prices', 'pr', "pr.type = 'default'")
        .select('pr.value')
        .where('p.id = :id', { id: p.id })
        .getRawOne();
      if (pr?.pr_value != null) priceMap.set(p.id, Number(pr.pr_value));
    }

    for (const it of dto.items) {
      const item = this.itemRepo.create({
        orderRequestId: order.id,
        productId: it.productId,
        quantity: it.quantity,
        priceSnapshot: priceMap.get(it.productId) ?? undefined,
        comment: it.comment ?? undefined,
      });
      await this.itemRepo.save(item);
    }

    await this.statusHistoryRepo.save(
      this.statusHistoryRepo.create({
        orderRequestId: order.id,
        status: OrderRequestStatus.NEW,
        reason: undefined,
        userId: undefined,
      }),
    );

    this.audit.log('OrderRequest', order.id, 'created', null, { customerId: customer.id, itemsCount: dto.items.length });
    await this.notifications.notifyManagersNewOrder(order.id);
    return this.findOne(order.id, customer.id, 'customer');
  }

  async findOne(orderId: string, customerIdOrManager: string, as: 'customer' | 'manager'): Promise<OrderRequest> {
    const order = await this.orderRepo.findOne({
      where: { id: orderId },
      relations: ['items', 'items.product', 'customer', 'statusHistory', 'comments'],
    });
    if (!order) throw new NotFoundException('Order not found');
    if (as === 'customer' && order.customerId !== customerIdOrManager) throw new NotFoundException('Order not found');
    return order;
  }

  async listByCustomer(customerId: string, limit = 50, offset = 0): Promise<{ items: OrderRequest[]; total: number }> {
    const [items, total] = await this.orderRepo.findAndCount({
      where: { customerId },
      relations: ['items', 'items.product'],
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
    });
    return { items, total };
  }

  async listForManager(filters: {
    status?: OrderRequestStatus;
    limit?: number;
    offset?: number;
  }): Promise<{ items: OrderRequest[]; total: number }> {
    const qb = this.orderRepo
      .createQueryBuilder('o')
      .leftJoinAndSelect('o.items', 'i')
      .leftJoinAndSelect('i.product', 'p')
      .leftJoinAndSelect('o.customer', 'c')
      .orderBy('o.createdAt', 'DESC');
    if (filters.status) qb.andWhere('o.status = :status', { status: filters.status });
    const total = await qb.getCount();
    const limit = Math.min(filters.limit ?? 50, 100);
    const offset = filters.offset ?? 0;
    const items = await qb.take(limit).skip(offset).getMany();
    return { items, total };
  }

  async updateStatus(orderId: string, manager: User, dto: UpdateOrderStatusDto): Promise<OrderRequest> {
    const order = await this.orderRepo.findOne({ where: { id: orderId }, relations: ['items', 'customer'] });
    if (!order) throw new NotFoundException('Order not found');
    order.status = dto.status;
    await this.orderRepo.save(order);
    await this.statusHistoryRepo.save(
      this.statusHistoryRepo.create({
        orderRequestId: orderId,
        status: dto.status,
        reason: dto.reason ?? undefined,
        userId: manager.id,
      }),
    );
    this.audit.log('OrderRequest', orderId, 'status_changed', manager.id, { status: dto.status, reason: dto.reason });
    return this.findOne(orderId, manager.id, 'manager');
  }

  async addComment(orderId: string, authorId: string, authorType: string, body: string): Promise<OrderComment> {
    const order = await this.orderRepo.findOne({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Order not found');
    const comment = this.commentRepo.create({ orderRequestId: orderId, authorId, authorType, body });
    return this.commentRepo.save(comment);
  }

  async updateItems(
    orderId: string,
    items: Array<{ productId: string; quantity: number; comment?: string }>,
  ): Promise<OrderRequest> {
    const order = await this.orderRepo.findOne({ where: { id: orderId }, relations: ['items'] });
    if (!order) throw new NotFoundException('Order not found');
    if (order.status === OrderRequestStatus.SENT_TO_WAREHOUSE || order.status === OrderRequestStatus.DONE) {
      throw new BadRequestException('Cannot edit order already sent to warehouse');
    }
    await this.itemRepo.delete({ orderRequestId: orderId });
    const productIds = items.map((i) => i.productId);
    const products = await this.productRepo.find({ where: { id: In(productIds) } });
    const priceMap = new Map<string, number>();
    for (const p of products) {
      const pr = await this.productRepo
        .createQueryBuilder('p')
        .leftJoin('p.prices', 'pr', "pr.type = 'default'")
        .select('pr.value')
        .where('p.id = :id', { id: p.id })
        .getRawOne();
      if (pr?.pr_value != null) priceMap.set(p.id, Number(pr.pr_value));
    }
    for (const it of items) {
      await this.itemRepo.save(
        this.itemRepo.create({
          orderRequestId: orderId,
          productId: it.productId,
          quantity: it.quantity,
          priceSnapshot: priceMap.get(it.productId) ?? undefined,
          comment: it.comment ?? undefined,
        }),
      );
    }
    return this.orderRepo.findOneOrFail({
      where: { id: orderId },
      relations: ['items', 'items.product', 'customer', 'statusHistory', 'comments'],
    });
  }

  async setMoyskladIds(orderId: string, demandId: string, demandHref: string): Promise<void> {
    await this.orderRepo.update(orderId, {
      moyskladDemandId: demandId,
      moyskladDemandHref: demandHref,
      status: OrderRequestStatus.SENT_TO_WAREHOUSE,
    });
  }
}
