import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { MoyskladService } from '../moysklad/moysklad.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../../database/entities/product.entity';
import { ProductType } from '../../database/entities/product.entity';

@Processor('moysklad-sync')
export class SyncProcessor extends WorkerHost {
  private readonly logger = new Logger(SyncProcessor.name);

  constructor(
    private readonly moysklad: MoyskladService,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {
    super();
  }

  async process(job: Job): Promise<void> {
    if (job.name === 'sync-products') {
      await this.syncProducts();
    } else if (job.name === 'sync-stock') {
      await this.syncStock();
    }
  }

  private async syncProducts(): Promise<void> {
    this.logger.log('Sync products started');
    let offset = 0;
    const limit = 100;
    let hasMore = true;
    while (hasMore) {
      try {
        const { rows } = await this.moysklad.fetchProducts(limit, offset);
        for (const row of rows ?? []) {
          await this.upsertProduct(row);
        }
        hasMore = (rows?.length ?? 0) === limit;
        offset += limit;
      } catch (e) {
        this.logger.warn('Sync products error: ' + (e as Error).message);
        break;
      }
    }
    this.logger.log('Sync products finished');
  }

  private async upsertProduct(row: any): Promise<void> {
    const existing = await this.productRepo.findOne({ where: { moyskladId: row.id } });
    const type = this.moysklad.mapProductType(row.name ?? row.description);
    const data = {
      moyskladId: row.id,
      name: row.name ?? '',
      code: row.code ?? null,
      category: row.pathName ?? null,
      categoryMoyskladId: row.productFolder?.meta?.href ?? null,
      unit: row.uom?.name ?? 'шт',
      unitMoyskladId: row.uom?.meta?.href ?? null,
      imageUrl: row.minimumPrice?.value ?? null,
      type,
      archived: row.archived ?? false,
      lastSyncedAt: new Date(),
    };
    if (existing) {
      await this.productRepo.update(existing.id, data);
    } else {
      await this.productRepo.save(this.productRepo.create(data));
    }
  }

  private async syncStock(): Promise<void> {
    this.logger.log('Sync stock started');
    // TODO: call Moysklad report/stock and update stock_levels
    this.logger.log('Sync stock finished');
  }
}
