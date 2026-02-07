import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { SyncService } from './sync.service';
import { SyncProcessor } from './sync.processor';
import { MoyskladModule } from '../moysklad/moysklad.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../../database/entities/product.entity';
import { StockLevel } from '../../database/entities/stock-level.entity';
import { Price } from '../../database/entities/price.entity';

@Module({
  imports: [
    BullModule.registerQueue({ name: 'moysklad-sync' }),
    TypeOrmModule.forFeature([Product, StockLevel, Price]),
    MoyskladModule,
  ],
  providers: [SyncService, SyncProcessor],
  exports: [SyncService],
})
export class SyncModule {}
