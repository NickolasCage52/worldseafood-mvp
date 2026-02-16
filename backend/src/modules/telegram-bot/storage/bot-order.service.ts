import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TelegramBotOrder, TelegramBotOrderItem } from '../../../database/entities/telegram-bot-order.entity';

@Injectable()
export class BotOrderService {
  constructor(
    @InjectRepository(TelegramBotOrder)
    private readonly repo: Repository<TelegramBotOrder>,
  ) {}

  async generateOrderNumber(): Promise<string> {
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const prefix = `WS-${today}-`;
    const last = await this.repo
      .createQueryBuilder('o')
      .where('o.orderNumber LIKE :prefix', { prefix: prefix + '%' })
      .orderBy('o.orderNumber', 'DESC')
      .getOne();
    let seq = 1;
    if (last?.orderNumber) {
      const num = last.orderNumber.slice(prefix.length);
      seq = parseInt(num, 10) + 1;
    }
    return prefix + String(seq).padStart(4, '0');
  }

  async findByIdempotencyKey(
    telegramUserId: string,
    idempotencyKey: string,
  ): Promise<TelegramBotOrder | null> {
    return this.repo.findOne({
      where: { telegramUserId, idempotencyKey },
    });
  }

  async create(params: {
    telegramUserId: string;
    customerType: string;
    name: string | null;
    company: string | null;
    phone: string | null;
    address: string | null;
    deliveryTime: string | null;
    workingHours: string | null;
    commentCourier: string | null;
    orderComment: string | null;
    paymentMethod: string | null;
    items: TelegramBotOrderItem[];
    totalRub: number | null;
    idempotencyKey: string | null;
  }): Promise<TelegramBotOrder> {
    const orderNumber = await this.generateOrderNumber();
    const order = this.repo.create({
      ...params,
      orderNumber,
      status: 'NEW',
    });
    return this.repo.save(order);
  }

  async findByOrderNumber(orderNumber: string): Promise<TelegramBotOrder | null> {
    return this.repo.findOne({ where: { orderNumber } });
  }

  async updateStatus(orderNumber: string, status: string): Promise<TelegramBotOrder | null> {
    const order = await this.repo.findOne({ where: { orderNumber } });
    if (!order) return null;
    order.status = status;
    await this.repo.save(order);
    return order;
  }

  async getLastOrderByUser(telegramUserId: string): Promise<TelegramBotOrder | null> {
    return this.repo.findOne({
      where: { telegramUserId },
      order: { createdAt: 'DESC' },
    });
  }
}
