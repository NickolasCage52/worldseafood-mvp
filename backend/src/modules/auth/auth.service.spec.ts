import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { CustomersService } from '../customers/customers.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: JwtService, useValue: { sign: () => 'mock-jwt' } },
        { provide: UsersService, useValue: { findByTelegramId: () => null, findOne: () => null } },
        { provide: CustomersService, useValue: { findOrCreateByTelegram: async (p: any) => ({ id: 'c1', ...p }) } },
      ],
    }).compile();
    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateTelegramWebAppInitData', () => {
    it('should return false when initData is empty', () => {
      expect(service.validateTelegramWebAppInitData('')).toBe(false);
    });

    it('should return false when initData has no hash', () => {
      expect(service.validateTelegramWebAppInitData('query_id=AAHdF&user=%7B%22id%22%3A123%7D')).toBe(false);
    });
  });

  describe('parseTelegramInitData', () => {
    it('should return null when no user in initData', () => {
      expect(service.parseTelegramInitData('query_id=AAHdF')).toBeNull();
    });

    it('should parse user from initData', () => {
      const parsed = service.parseTelegramInitData('user=' + encodeURIComponent(JSON.stringify({ id: 123, first_name: 'Test' })));
      expect(parsed).toEqual({ telegramId: '123', firstName: 'Test', username: undefined, lastName: undefined });
    });
  });
});
