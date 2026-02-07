import { Injectable, OnModuleInit } from '@nestjs/common';
import { Telegraf } from 'telegraf';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderRequest } from '../../database/entities/order-request.entity';
import { User } from '../../database/entities/user.entity';

@Injectable()
export class NotificationsService implements OnModuleInit {
  private bot: Telegraf | null = null;

  constructor(
    @InjectRepository(OrderRequest)
    private readonly orderRepo: Repository<OrderRequest>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  onModuleInit() {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (token) this.bot = new Telegraf(token);
  }

  private getManagerChatId(): string | null {
    return process.env.TELEGRAM_MANAGER_CHAT_ID || null;
  }

  async notifyManagersNewOrder(orderId: string): Promise<void> {
    const chatId = this.getManagerChatId();
    if (!chatId || !this.bot) return;

    const order = await this.orderRepo.findOne({
      where: { id: orderId },
      relations: ['items', 'items.product', 'customer'],
    });
    if (!order) return;

    const lines: string[] = [
      `🆕 Новая заявка #${order.number}`,
      `Клиент: ${order.customer?.firstName ?? ''} ${order.customer?.lastName ?? ''} (@${order.customer?.username ?? '—'})`,
      `Телефон: ${order.customer?.contactPhone ?? '—'}`,
      `Комментарий: ${order.comment ?? '—'}`,
      '',
      'Позиции:',
    ];
    let total = 0;
    for (const it of order.items ?? []) {
      const price = it.priceSnapshot ? Number(it.priceSnapshot) : 0;
      const sum = price * Number(it.quantity);
      total += sum;
      lines.push(`• ${it.product?.name ?? it.productId}: ${it.quantity} × ${price} ₽ = ${sum} ₽`);
    }
    lines.push('', `Итого: ${total} ₽`);
    if (order.deliveryInfo?.workingHours) lines.push(`Время работы: ${order.deliveryInfo.workingHours}`);
    if (order.deliveryInfo?.deliveryTime) lines.push(`Время доставки: ${order.deliveryInfo.deliveryTime}`);
    if (order.deliveryInfo?.howToArrive) lines.push(`Как заехать: ${order.deliveryInfo.howToArrive}`);
    if (order.deliveryInfo?.notes) lines.push(`Нюансы: ${order.deliveryInfo.notes}`);

    const text = lines.join('\n');
    const keyboard = {
      inline_keyboard: [
        [
          { text: 'В работу', callback_data: `order:${orderId}:IN_PROGRESS` },
          { text: 'Подтвердить', callback_data: `order:${orderId}:CONFIRMED` },
        ],
        [
          { text: 'Уточнить', callback_data: `order:${orderId}:clarify` },
          { text: 'Отменить', callback_data: `order:${orderId}:CANCELED` },
        ],
      ],
    };
    await this.bot.telegram.sendMessage(chatId, text, { reply_markup: keyboard });
  }

  async sendToWarehouseChat(orderId: string, text: string): Promise<void> {
    const chatId = process.env.TELEGRAM_WAREHOUSE_CHAT_ID || null;
    if (!chatId || !this.bot) return;
    await this.bot.telegram.sendMessage(chatId, text);
  }
}
