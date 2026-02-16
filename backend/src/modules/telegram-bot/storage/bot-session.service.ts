import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TelegramBotSession, BotSessionState } from '../../../database/entities/telegram-bot-session.entity';

@Injectable()
export class BotSessionService {
  constructor(
    @InjectRepository(TelegramBotSession)
    private readonly repo: Repository<TelegramBotSession>,
  ) {}

  async getState(telegramUserId: string): Promise<BotSessionState> {
    const row = await this.repo.findOne({ where: { telegramUserId } });
    return row?.state ?? {};
  }

  async setState(telegramUserId: string, state: BotSessionState): Promise<void> {
    await this.repo.upsert(
      { telegramUserId, state, updatedAt: new Date() },
      { conflictPaths: ['telegramUserId'] },
    );
  }

  /**
   * Merge patch into state. Keys with value `undefined` in patch are NOT written,
   * so e.g. updateState(uid, { step: 'cart' }) never clears cart.
   */
  async updateState(
    telegramUserId: string,
    patch: Partial<BotSessionState>,
  ): Promise<BotSessionState> {
    const current = await this.getState(telegramUserId);
    const next = { ...current };
    for (const key of Object.keys(patch) as (keyof BotSessionState)[]) {
      const v = patch[key];
      if (v !== undefined) (next as Record<string, unknown>)[key] = v;
    }
    await this.setState(telegramUserId, next);
    return next;
  }

  async clearCart(telegramUserId: string): Promise<void> {
    await this.updateState(telegramUserId, { cart: [], step: 'main' });
  }
}
