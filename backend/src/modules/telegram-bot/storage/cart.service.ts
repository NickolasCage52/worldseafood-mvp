import { Injectable } from '@nestjs/common';
import { BotSessionService } from './bot-session.service';
import type { BotSessionState } from '../../../database/entities/telegram-bot-session.entity';

export type CartLine = NonNullable<BotSessionState['cart']>[number];

@Injectable()
export class CartService {
  constructor(private readonly session: BotSessionService) {}

  async getCart(telegramUserId: string): Promise<CartLine[]> {
    const state = await this.session.getState(telegramUserId);
    return state.cart ?? [];
  }

  getItemQty(telegramUserId: string, productId: string): Promise<number> {
    return this.getCart(telegramUserId).then(
      (cart) => cart.find((i) => i.productId === productId)?.quantity ?? 0,
    );
  }

  async addItem(
    telegramUserId: string,
    productId: string,
    deltaQty: number,
    line: Omit<CartLine, 'productId' | 'quantity'> & { quantity?: number },
  ): Promise<CartLine[]> {
    const cart = await this.getCart(telegramUserId);
    const next = [...cart];
    const idx = next.findIndex((i) => i.productId === productId);
    const currentQty = idx >= 0 ? next[idx].quantity : 0;
    const newQty = currentQty + deltaQty;
    if (newQty <= 0) {
      if (idx >= 0) next.splice(idx, 1);
    } else {
      const entry: CartLine = {
        productId,
        name: line.name,
        unit: line.unit,
        quantity: newQty,
        retailPriceRub: line.retailPriceRub,
      };
      if (idx >= 0) next[idx] = entry;
      else next.push(entry);
    }
    await this.session.updateState(telegramUserId, { cart: next });
    return next;
  }

  async setQty(
    telegramUserId: string,
    productId: string,
    qty: number,
    line: Omit<CartLine, 'productId' | 'quantity'>,
  ): Promise<CartLine[]> {
    const cart = await this.getCart(telegramUserId);
    const next = [...cart];
    const idx = next.findIndex((i) => i.productId === productId);
    if (qty <= 0) {
      if (idx >= 0) next.splice(idx, 1);
    } else {
      const entry: CartLine = { ...line, productId, quantity: qty };
      if (idx >= 0) next[idx] = entry;
      else next.push(entry);
    }
    await this.session.updateState(telegramUserId, { cart: next });
    return next;
  }

  async removeItem(telegramUserId: string, productId: string): Promise<CartLine[]> {
    const cart = (await this.getCart(telegramUserId)).filter((i) => i.productId !== productId);
    await this.session.updateState(telegramUserId, { cart });
    return cart;
  }

  async clearCart(telegramUserId: string): Promise<void> {
    await this.session.clearCart(telegramUserId);
  }
}
