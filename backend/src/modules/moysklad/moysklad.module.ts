import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { MoyskladService } from './moysklad.service';
import { MoyskladController } from './moysklad.controller';
import { OrdersModule } from '../orders/orders.module';

@Module({
  imports: [
    HttpModule.register({
      baseURL: 'https://api.moysklad.ru/api/remap/1.2',
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' },
    }),
    OrdersModule,
  ],
  providers: [MoyskladService],
  controllers: [MoyskladController],
  exports: [MoyskladService],
})
export class MoyskladModule {}
