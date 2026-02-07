import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrdersService } from './orders.service';
import {
  OrderRequest,
  OrderItem,
  OrderStatusHistory,
  OrderComment,
  CartDraft,
} from '../../database/entities';
import { Product } from '../../database/entities/product.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { AuditService } from '../audit/audit.service';
import { Customer } from '../../database/entities/customer.entity';
import { OrderRequestStatus } from '../../database/entities/order-request.entity';

describe('OrdersService', () => {
  let service: OrdersService;
  let orderRepo: Repository<OrderRequest>;

  const mockCustomer = { id: 'cust-1', telegramId: '123' } as Customer;
  const mockOrder = {
    id: 'order-1',
    number: 1,
    customerId: 'cust-1',
    status: OrderRequestStatus.NEW,
    idempotencyKey: 'key-1',
  } as OrderRequest;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: getRepositoryToken(OrderRequest), useValue: { findOne: jest.fn(), create: jest.fn(), save: jest.fn(), update: jest.fn() } },
        { provide: getRepositoryToken(OrderItem), useValue: { create: jest.fn(), save: jest.fn(), delete: jest.fn() } },
        { provide: getRepositoryToken(OrderStatusHistory), useValue: { create: jest.fn(), save: jest.fn() } },
        { provide: getRepositoryToken(OrderComment), useValue: { create: jest.fn(), save: jest.fn() } },
        { provide: getRepositoryToken(CartDraft), useValue: { findOne: jest.fn(), create: jest.fn(), save: jest.fn() } },
        { provide: getRepositoryToken(Product), useValue: { find: jest.fn(), createQueryBuilder: jest.fn(() => ({ leftJoin: jest.fn().mockReturnThis(), select: jest.fn().mockReturnThis(), where: jest.fn().mockReturnThis(), getRawOne: jest.fn().mockResolvedValue({ pr_value: 100 }) })) } },
        { provide: NotificationsService, useValue: { notifyManagersNewOrder: jest.fn() } },
        { provide: AuditService, useValue: { log: jest.fn() } },
      ],
    }).compile();
    service = module.get<OrdersService>(OrdersService);
    orderRepo = module.get(getRepositoryToken(OrderRequest));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createOrder idempotency', () => {
    it('should return existing order when idempotencyKey matches', async () => {
      jest.spyOn(orderRepo, 'findOne').mockResolvedValue(mockOrder);
      const result = await service.createOrder(mockCustomer, {
        items: [{ productId: 'p1', quantity: 1 }],
        idempotencyKey: 'key-1',
      });
      expect(result).toBe(mockOrder);
      expect(orderRepo.create).not.toHaveBeenCalled();
    });
  });
});
