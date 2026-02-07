import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../../database/entities/product.entity';
import { StockLevel } from '../../database/entities/stock-level.entity';
import { Price } from '../../database/entities/price.entity';

const CACHE_TTL_SEC = 60 * 5; // 5 min

export interface PublicProductDto {
  id: string;
  name: string;
  code: string | null;
  category: string | null;
  unit: string;
  imageUrl: string | null;
  type: string | null;
  price: number | null;
  stock: number;
}

@Injectable()
export class PublicProductsService {
  private cache: { data: PublicProductDto[]; expires: number } | null = null;

  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(StockLevel)
    private readonly stockRepo: Repository<StockLevel>,
    @InjectRepository(Price)
    private readonly priceRepo: Repository<Price>,
  ) {}

  async getProductsWithStock(apiKey?: string): Promise<PublicProductDto[]> {
    const now = Date.now();
    if (this.cache && this.cache.expires > now) return this.cache.data;

    const products = await this.productRepo.find({
      where: { archived: false },
      relations: ['prices', 'stockLevels'],
      order: { name: 'ASC' },
    });

    const dtos: PublicProductDto[] = products.map((p) => {
      const price = p.prices?.find((pr) => pr.type === 'default');
      const stock = (p.stockLevels ?? []).reduce((sum, s) => sum + Number(s.quantity), 0);
      return {
        id: p.id,
        name: p.name,
        code: p.code ?? null,
        category: p.category ?? null,
        unit: p.unit,
        imageUrl: p.imageUrl ?? null,
        type: p.type ?? null,
        price: price ? Number(price.value) : null,
        stock,
      };
    });

    this.cache = { data: dtos, expires: now + CACHE_TTL_SEC * 1000 };
    return dtos;
  }

  invalidateCache(): void {
    this.cache = null;
  }
}
