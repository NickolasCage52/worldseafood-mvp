import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHmac } from 'crypto';
import { UsersService } from '../users/users.service';
import { CustomersService } from '../customers/customers.service';
import { User } from '../../database/entities/user.entity';
import { Customer } from '../../database/entities/customer.entity';

export type AuthPayload = { sub: string; type: 'customer' | 'manager'; telegramId: string };

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
    private readonly customersService: CustomersService,
  ) {}

  validateTelegramWebAppInitData(initData: string): boolean {
    const secret = process.env.TELEGRAM_BOT_TOKEN;
    if (!secret) return false;
    const urlParams = new URLSearchParams(initData);
    const hash = urlParams.get('hash');
    urlParams.delete('hash');
    const sorted = [...urlParams.entries()].sort(([a], [b]) => a.localeCompare(b));
    const dataCheckString = sorted.map(([k, v]) => `${k}=${v}`).join('\n');
    const secretKey = createHmac('sha256', 'WebAppData').update(secret).digest();
    const calculated = createHmac('sha256', secretKey).update(dataCheckString).digest('hex');
    return calculated === hash;
  }

  parseTelegramInitData(initData: string): { telegramId: string; username?: string; firstName?: string; lastName?: string } | null {
    try {
      const urlParams = new URLSearchParams(initData);
      const userStr = urlParams.get('user');
      if (!userStr) return null;
      const user = JSON.parse(userStr) as { id: number; username?: string; first_name?: string; last_name?: string };
      return {
        telegramId: String(user.id),
        username: user.username,
        firstName: user.first_name,
        lastName: user.last_name,
      };
    } catch {
      return null;
    }
  }

  async loginTelegram(initData: string): Promise<{ accessToken: string; user: User | Customer; type: 'customer' | 'manager' }> {
    if (!this.validateTelegramWebAppInitData(initData)) {
      throw new UnauthorizedException('Invalid Telegram init data');
    }
    const parsed = this.parseTelegramInitData(initData);
    if (!parsed) throw new UnauthorizedException('Invalid user in init data');

    const manager = await this.usersService.findByTelegramId(parsed.telegramId);
    if (manager) {
      const payload: AuthPayload = { sub: manager.id, type: 'manager', telegramId: manager.telegramId };
      const accessToken = this.jwtService.sign(payload);
      return { accessToken, user: manager, type: 'manager' };
    }

    const customer = await this.customersService.findOrCreateByTelegram(parsed);
    const payload: AuthPayload = { sub: customer.id, type: 'customer', telegramId: customer.telegramId };
    const accessToken = this.jwtService.sign(payload);
    return { accessToken, user: customer, type: 'customer' };
  }

  async validateJwtPayload(payload: AuthPayload): Promise<User | Customer | null> {
    if (payload.type === 'manager') {
      return this.usersService.findOne(payload.sub) as Promise<User | null>;
    }
    return this.customersService.findOne(payload.sub) as Promise<Customer | null>;
  }
}
