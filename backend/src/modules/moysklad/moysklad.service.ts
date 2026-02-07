import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderRequest } from '../../database/entities/order-request.entity';
import { OrdersService } from '../orders/orders.service';
import { ProductType } from '../../database/entities/product.entity';

const MOYSKLAD_DEMAND_META = 'https://api.moysklad.ru/api/remap/1.2/entity/demand';

export interface MoyskladConfig {
  login: string;
  password: string;
  rateLimitPerSec?: number;
}

@Injectable()
export class MoyskladService {
  private readonly logger = new Logger(MoyskladService.name);
  private readonly config: MoyskladConfig | null = null;

  constructor(
    private readonly http: HttpService,
    @InjectRepository(OrderRequest)
    private readonly orderRepo: Repository<OrderRequest>,
    private readonly ordersService: OrdersService,
  ) {
    const login = process.env.MOYSKLAD_LOGIN;
    const password = process.env.MOYSKLAD_PASSWORD;
    if (login && password) {
      this.config = {
        login,
        password,
        rateLimitPerSec: parseInt(process.env.MOYSKLAD_RATE_LIMIT || '5', 10),
      };
    }
  }

  private getAuthHeader(): string {
    if (!this.config) throw new Error('Moysklad not configured');
    return Buffer.from(`${this.config.login}:${this.config.password}`).toString('base64');
  }

  async request<T>(method: string, path: string, body?: unknown, idempotencyKey?: string): Promise<T> {
    const url = path.startsWith('http') ? path : `https://api.moysklad.ru/api/remap/1.2${path}`;
    const headers: Record<string, string> = {
      Authorization: `Basic ${this.getAuthHeader()}`,
      'Content-Type': 'application/json',
    };
    if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;

    try {
      const res = await firstValueFrom(
        this.http.request<T>({ method, url, data: body, headers }),
      );
      return (res as { data: T }).data;
    } catch (e: any) {
      this.logger.warn(`Moysklad request failed: ${e?.response?.status} ${e?.message}`);
      throw e;
    }
  }

  async createDemandFromOrder(orderId: string): Promise<{ id: string; href: string }> {
    const order = await this.orderRepo.findOne({
      where: { id: orderId },
      relations: ['items', 'items.product', 'customer'],
    });
    if (!order) throw new Error('Order not found');
    if (order.moyskladDemandId) return { id: order.moyskladDemandId, href: order.moyskladDemandHref ?? '' };

    const agentId = process.env.MOYSKLAD_AGENT_ID; // контрагент (клиент) в МойСклад
    const storeId = process.env.MOYSKLAD_STORE_ID;
    const demandBody = {
      name: `Заявка #${order.number}`,
      description: order.comment ?? undefined,
      agent: agentId ? { meta: { href: `https://api.moysklad.ru/api/remap/1.2/entity/counterparty/${agentId}` } } : undefined,
      store: storeId ? { meta: { href: `https://api.moysklad.ru/api/remap/1.2/entity/store/${storeId}` } } : undefined,
      positions: (order.items ?? []).map((it) => ({
        quantity: Number(it.quantity),
        assortment: { meta: { href: `https://api.moysklad.ru/api/remap/1.2/entity/product/${it.product?.moyskladId ?? it.productId}` } },
        price: (Number(it.priceSnapshot) ?? 0) * 100,
      })),
    };

    const idempotencyKey = order.idempotencyKey ?? `order-${orderId}-${order.updatedAt?.getTime() ?? 0}`;
    const res = await this.request<{ id: string; meta: { href: string } }>(
      'POST',
      '/entity/demand',
      demandBody,
      idempotencyKey,
    );
    await this.ordersService.setMoyskladIds(orderId, res.id, res.meta.href);
    return { id: res.id, href: res.meta.href };
  }

  async fetchProducts(limit = 1000, offset = 0): Promise<{ rows: any[]; meta: { size: number } }> {
    const res = await this.request<{ rows: any[]; meta: { size: number } }>(
      'GET',
      `/entity/product?limit=${limit}&offset=${offset}`,
    );
    return res;
  }

  mapProductType(name?: string): ProductType | null {
    if (!name) return null;
    const n = name.toLowerCase();
    if (n.includes('жив') || n.includes('live')) return ProductType.LIVE;
    if (n.includes('замор') || n.includes('frozen')) return ProductType.FROZEN;
    if (n.includes('охлажд') || n.includes('chilled')) return ProductType.CHILLED;
    return null;
  }
}
