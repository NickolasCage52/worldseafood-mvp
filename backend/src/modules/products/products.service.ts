import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../../database/entities/product.entity';
import { StockLevel } from '../../database/entities/stock-level.entity';
import { Price } from '../../database/entities/price.entity';
import { ProductType } from '../../database/entities/product.entity';

export interface ProductListQuery {
  category?: string;
  type?: ProductType;
  inStock?: boolean;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'name' | 'price' | 'updated';
  order?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(StockLevel)
    private readonly stockRepo: Repository<StockLevel>,
    @InjectRepository(Price)
    private readonly priceRepo: Repository<Price>,
  ) {}

  async findAll(query: ProductListQuery = {}) {
    const qb = this.productRepo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.prices', 'pr', "pr.type = 'default'")
      .leftJoinAndSelect('p.stockLevels', 's')
      .where('p.archived = :archived', { archived: false });

    if (query.category) qb.andWhere('p.category = :category', { category: query.category });
    if (query.type) qb.andWhere('p.type = :type', { type: query.type });
    if (query.search) {
      qb.andWhere('(p.name ILIKE :search OR p.code ILIKE :search)', {
        search: `%${query.search}%`,
      });
    }
    if (query.inStock) {
      qb.andWhere(
        'EXISTS (SELECT 1 FROM stock_levels s2 WHERE s2."productId" = p.id AND s2.quantity > 0)',
      );
    }
    if (query.minPrice != null) {
      qb.andWhere('EXISTS (SELECT 1 FROM prices pr2 WHERE pr2."productId" = p.id AND pr2.value >= :minPrice)', {
        minPrice: query.minPrice,
      });
    }
    if (query.maxPrice != null) {
      qb.andWhere('EXISTS (SELECT 1 FROM prices pr2 WHERE pr2."productId" = p.id AND pr2.value <= :maxPrice)', {
        maxPrice: query.maxPrice,
      });
    }

    const sort = query.sort || 'name';
    const order = (query.order || 'asc').toUpperCase() as 'ASC' | 'DESC';
    if (sort === 'price') {
      qb.orderBy('(SELECT pr3.value FROM prices pr3 WHERE pr3."productId" = p.id AND pr3.type = \'default\' LIMIT 1)', order);
    } else if (sort === 'updated') {
      qb.orderBy('p.updatedAt', order);
    } else {
      qb.orderBy('p.name', order);
    }

    const limit = Math.min(query.limit ?? 50, 100);
    const offset = query.offset ?? 0;
    qb.take(limit).skip(offset);

    const [items, total] = await qb.getManyAndCount();
    return { items, total };
  }

  async findOne(id: string) {
    return this.productRepo.findOne({
      where: { id },
      relations: ['prices', 'stockLevels'],
    });
  }

  async getCategories(): Promise<string[]> {
    const rows = await this.productRepo
      .createQueryBuilder('p')
      .select('DISTINCT p.category')
      .where('p.archived = :archived', { archived: false })
      .andWhere('p.category IS NOT NULL')
      .orderBy('p.category')
      .getRawMany();
    return rows.map((r) => r.category).filter(Boolean);
  }
}
