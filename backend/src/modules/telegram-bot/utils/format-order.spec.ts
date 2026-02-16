import { formatManagerOrderMessage } from './format-order';
import { TelegramBotOrder } from '../../../database/entities/telegram-bot-order.entity';

describe('formatManagerOrderMessage', () => {
  const baseOrder: TelegramBotOrder = {
    id: 'uuid',
    telegramUserId: '123',
    orderNumber: 'WS-20250216-0001',
    customerType: 'retail',
    name: 'Иван',
    company: null,
    phone: '+79991234567',
    address: 'ул. Примерная, 1',
    deliveryTime: 'Завтра утро',
    workingHours: null,
    commentCourier: 'Звонок за 30 мин',
    orderComment: null,
    paymentMethod: 'Нал',
    items: [
      { productId: 'p1', name: 'Лосось', unit: 'kg', quantity: 2, retailPriceRub: 500 },
      { productId: 'p2', name: 'Креветки', unit: 'pcs', quantity: 3, retailPriceRub: 200 },
    ],
    totalRub: 1600,
    idempotencyKey: null,
    status: 'NEW',
    createdAt: new Date('2025-02-16T12:00:00Z'),
  };

  it('formats retail order with prices', () => {
    const text = formatManagerOrderMessage(baseOrder, { wholesaleNoPrices: false });
    expect(text).toContain('WS-20250216-0001');
    expect(text).toContain('Иван');
    expect(text).toContain('+79991234567');
    expect(text).toContain('Лосось');
    expect(text).toContain('2 кг');
    expect(text).toContain('1000');
    expect(text).toContain('Итого: 1600 ₽');
  });

  it('formats wholesale without prices when wholesaleNoPrices true', () => {
    const order: TelegramBotOrder = { ...baseOrder, customerType: 'wholesale' };
    const text = formatManagerOrderMessage(order, { wholesaleNoPrices: true });
    expect(text).toContain('Лосось — 2 кг');
    expect(text).not.toContain('₽');
    expect(text).not.toContain('500');
  });
});
