import { TelegramBotOrder, TelegramBotOrderItem } from '../../../database/entities/telegram-bot-order.entity';

/**
 * Format order for manager chat (single message).
 */
export function formatManagerOrderMessage(
  order: TelegramBotOrder,
  options: { wholesaleNoPrices: boolean; telegramUsername?: string },
): string {
  const lines: string[] = [
    `📋 Заявка ${order.orderNumber}`,
    `🕐 ${order.createdAt.toLocaleString('ru-RU')}`,
    '',
    '👤 Клиент:',
    `  Тип: ${order.customerType === 'retail' ? 'Розница' : 'Опт'}`,
    `  Компания/ресторан: ${order.company ?? '—'}`,
    `  Контакт: ${order.name ?? '—'}`,
    `  Телефон: ${order.phone ?? '—'}`,
    '',
    '🚚 Доставка:',
    `  Адрес: ${order.address ?? '—'}`,
    `  Время работы: ${order.workingHours ?? '—'}`,
    `  Желаемое время доставки: ${order.deliveryTime ?? '—'}`,
    `  Как заехать/парковка: ${order.commentCourier ?? '—'}`,
    '',
    `💳 Оплата: ${order.paymentMethod ?? '—'}`,
    order.orderComment ? `\n📝 Комментарий к заказу: ${order.orderComment}` : '',
    '',
    'Позиции:',
  ].filter(Boolean);

  for (const it of order.items as TelegramBotOrderItem[]) {
    const qtyUnit = `${it.quantity} ${it.unit === 'kg' ? 'кг' : 'шт'}`;
    if (options.wholesaleNoPrices) {
      lines.push(`• ${it.name} — ${qtyUnit}`);
    } else if (it.retailPriceRub != null) {
      const sum = it.quantity * it.retailPriceRub;
      lines.push(`• ${it.name} — ${qtyUnit} × ${it.retailPriceRub} ₽ = ${sum.toFixed(0)} ₽`);
    } else {
      lines.push(`• ${it.name} — ${qtyUnit} (цена по запросу)`);
    }
  }

  if (!options.wholesaleNoPrices && order.totalRub != null) {
    lines.push('', `Итого: ${Number(order.totalRub).toFixed(0)} ₽`);
  } else if (order.customerType === 'wholesale') {
    lines.push('', 'Итого: цены по запросу');
  }

  if (options.telegramUsername) {
    lines.push('', `Ответить клиенту: @${options.telegramUsername.replace(/^@/, '')}`);
  }

  return lines.join('\n');
}
