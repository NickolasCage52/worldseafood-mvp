import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  OrderRequest,
  OrderItem,
  OrderStatusHistory,
  OrderComment,
  CartDraft,
} from '../../database/entities';
import { Product } from '../../database/entities/product.entity';
import { OrdersService } from './orders.service';
import { OrdersClientController } from './orders-client.controller';
import { OrdersManagerController } from './orders-manager.controller';
import { NotificationsModule } from '../notifications/notifications.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      OrderRequest,
      OrderItem,
      OrderStatusHistory,
      OrderComment,
      CartDraft,
      Product,
    ]),
    NotificationsModule,
    AuditModule,
  ],
  providers: [OrdersService],
  controllers: [OrdersClientController, OrdersManagerController],
  exports: [OrdersService],
})
export class OrdersModule {}
