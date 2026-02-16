import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TelegramBotSession } from '../../database/entities/telegram-bot-session.entity';
import { TelegramBotOrder } from '../../database/entities/telegram-bot-order.entity';
import { loadBotConfig } from './config/bot-config';
import { StaticCatalogProvider } from './catalog/static-catalog.provider';
import { RemoteJsonCatalogProvider } from './catalog/remote-json-catalog.provider';
import { CatalogService } from './catalog/catalog.service';
import { BotSessionService } from './storage/bot-session.service';
import { CartService } from './storage/cart.service';
import { BotOrderService } from './storage/bot-order.service';
import { TelegramBotService } from './telegram-bot.service';
import { BOT_CONFIG, CATALOG_PROVIDER } from './constants';

@Module({
  imports: [
    TypeOrmModule.forFeature([TelegramBotSession, TelegramBotOrder]),
  ],
  providers: [
    {
      provide: BOT_CONFIG,
      useFactory: () => loadBotConfig(process.env),
    },
    {
      provide: CATALOG_PROVIDER,
      useFactory: (config: ReturnType<typeof loadBotConfig>) => {
        if (config?.catalogSource === 'json_url' && config.catalogJsonUrl) {
          return new RemoteJsonCatalogProvider(config.catalogJsonUrl);
        }
        return new StaticCatalogProvider('data');
      },
      inject: [BOT_CONFIG],
    },
    CatalogService,
    BotSessionService,
    CartService,
    BotOrderService,
    {
      provide: TelegramBotService,
      useFactory: (
        config: ReturnType<typeof loadBotConfig>,
        catalog: CatalogService,
        session: BotSessionService,
        cartService: CartService,
        orderService: BotOrderService,
      ) => new TelegramBotService(config, catalog, session, cartService, orderService),
      inject: [BOT_CONFIG, CatalogService, BotSessionService, CartService, BotOrderService],
    },
  ],
  exports: [TelegramBotService],
})
export class TelegramBotModule {}
