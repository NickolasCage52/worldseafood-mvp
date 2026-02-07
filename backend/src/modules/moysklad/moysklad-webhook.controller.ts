import { Body, Controller, Post } from '@nestjs/common';
import { SyncService } from '../sync/sync.service';
import { PublicProductsService } from '../public/public-products.service';

@Controller('api/webhooks/moysklad')
export class MoyskladWebhookController {
  constructor(
    private readonly sync: SyncService,
    private readonly publicProducts: PublicProductsService,
  ) {}

  @Post()
  async handle(@Body() body: { events?: Array<{ meta?: { type?: string } }> }) {
    const events = body?.events ?? [];
    const hasProductOrStock = events.some(
      (e) =>
        e.meta?.type === 'product' ||
        e.meta?.type === 'stock' ||
        e.meta?.type === 'demand',
    );
    if (hasProductOrStock) {
      this.publicProducts.invalidateCache();
      await this.sync.triggerProductsSync();
    }
    return { ok: true };
  }
}
