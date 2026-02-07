import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../../database/entities/product.entity';
import { StockLevel } from '../../database/entities/stock-level.entity';
import { Price } from '../../database/entities/price.entity';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
@Module({
  imports: [
    TypeOrmModule.forFeature([Product, StockLevel, Price]),
  ],
  providers: [ProductsService],
  controllers: [ProductsController],
  exports: [ProductsService],
})
export class ProductsModule {}
