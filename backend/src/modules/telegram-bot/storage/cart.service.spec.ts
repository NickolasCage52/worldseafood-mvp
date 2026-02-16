import { Test, TestingModule } from '@nestjs/testing';
import { CartService, type CartLine } from './cart.service';
import { BotSessionService } from './bot-session.service';
import type { BotSessionState } from '../../../database/entities/telegram-bot-session.entity';

describe('CartService', () => {
  let service: CartService;
  const uid = '12345';
  const storedState: { [key: string]: BotSessionState } = {};

  const mockSession = {
    getState: jest.fn().mockImplementation((telegramUserId: string) => {
      return Promise.resolve(storedState[telegramUserId] ?? {});
    }),
    updateState: jest.fn().mockImplementation((telegramUserId: string, patch: Partial<BotSessionState>) => {
      const current = storedState[telegramUserId] ?? {};
      const next = { ...current };
      for (const key of Object.keys(patch) as (keyof BotSessionState)[]) {
        const v = patch[key];
        if (v !== undefined) (next as Record<string, unknown>)[key] = v;
      }
      storedState[telegramUserId] = next;
      return Promise.resolve(next);
    }),
    clearCart: jest.fn().mockImplementation((telegramUserId: string) => {
      storedState[telegramUserId] = { ...(storedState[telegramUserId] ?? {}), cart: [], step: 'main' };
      return Promise.resolve();
    }),
  };

  beforeEach(async () => {
    Object.keys(storedState).forEach((k) => delete storedState[k]);
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CartService,
        { provide: BotSessionService, useValue: mockSession },
      ],
    }).compile();
    service = module.get(CartService);
  });

  it('getCart returns empty when no session', async () => {
    const cart = await service.getCart(uid);
    expect(cart).toEqual([]);
  });

  it('addItem adds product and cart is not reinitialized', async () => {
    const line = { name: 'Сибас', unit: 'kg' as const, retailPriceRub: 500 };
    const cart1 = await service.addItem(uid, 'p1', 1, line);
    expect(cart1).toHaveLength(1);
    expect(cart1[0]).toMatchObject({ productId: 'p1', name: 'Сибас', quantity: 1, unit: 'kg' });

    const cart2 = await service.addItem(uid, 'p1', 0.5, line);
    expect(cart2).toHaveLength(1);
    expect(cart2[0].quantity).toBe(1.5);

    const got = await service.getCart(uid);
    expect(got).toHaveLength(1);
    expect(got[0].quantity).toBe(1.5);
  });

  it('addItem second product keeps first', async () => {
    await service.addItem(uid, 'p1', 1, { name: 'A', unit: 'kg' });
    const cart = await service.addItem(uid, 'p2', 2, { name: 'B', unit: 'pcs' });
    expect(cart).toHaveLength(2);
    expect(cart.find((i) => i.productId === 'p1')?.quantity).toBe(1);
    expect(cart.find((i) => i.productId === 'p2')?.quantity).toBe(2);
  });

  it('setQty updates quantity and remove when 0', async () => {
    await service.addItem(uid, 'p1', 1, { name: 'A', unit: 'kg' });
    const cart1 = await service.setQty(uid, 'p1', 3, { name: 'A', unit: 'kg' });
    expect(cart1[0].quantity).toBe(3);

    const cart2 = await service.setQty(uid, 'p1', 0, { name: 'A', unit: 'kg' });
    expect(cart2).toHaveLength(0);
  });

  it('removeItem removes product and leaves others', async () => {
    await service.addItem(uid, 'p1', 1, { name: 'A', unit: 'kg' });
    await service.addItem(uid, 'p2', 1, { name: 'B', unit: 'pcs' });
    const cart = await service.removeItem(uid, 'p1');
    expect(cart).toHaveLength(1);
    expect(cart[0].productId).toBe('p2');
  });

  it('clearCart empties cart', async () => {
    await service.addItem(uid, 'p1', 1, { name: 'A', unit: 'kg' });
    await service.clearCart(uid);
    const cart = await service.getCart(uid);
    expect(cart).toEqual([]);
  });
});
