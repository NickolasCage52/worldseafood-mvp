import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../../database/entities/product.entity';
import { StockLevel } from '../../database/entities/stock-level.entity';
import { Price } from '../../database/entities/price.entity';
import { PublicProductsService } from './public-products.service';
import { PublicProductsController } from './public-products.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, StockLevel, Price]),
  ],
  providers: [PublicProductsService],
  controllers: [PublicProductsController],
  exports: [PublicProductsService],
})
export class PublicModule {}
