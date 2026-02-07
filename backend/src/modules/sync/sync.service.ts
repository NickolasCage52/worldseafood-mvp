import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class SyncService {
  constructor(
    @InjectQueue('moysklad-sync')
    private readonly syncQueue: Queue,
  ) {}

  async triggerProductsSync(): Promise<void> {
    await this.syncQueue.add('sync-products', {}, { jobId: 'sync-products-latest', removeOnComplete: true });
  }

  async triggerStockSync(): Promise<void> {
    await this.syncQueue.add('sync-stock', {}, { jobId: 'sync-stock-latest', removeOnComplete: true });
  }
}
