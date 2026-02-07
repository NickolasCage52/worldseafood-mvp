import { Module } from '@nestjs/common';
import { SyncModule } from '../sync/sync.module';
import { PublicModule } from '../public/public.module';
import { MoyskladWebhookController } from '../moysklad/moysklad-webhook.controller';

@Module({
  imports: [SyncModule, PublicModule],
  controllers: [MoyskladWebhookController],
})
export class WebhooksModule {}
