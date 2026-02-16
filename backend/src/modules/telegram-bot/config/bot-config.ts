/**
 * Validated config for the Telegram order bot.
 * Throws at startup if required vars are missing.
 */
export type CatalogSource = 'static' | 'json_url';
export type WholesaleMode = 'no_prices' | 'price_on_request';

export interface BotConfig {
  telegramBotToken: string;
  /** Manager group/supergroup chat id. If empty, dry-run (log only). */
  managerChatId: string | null;
  webappUrl: string;
  catalogSource: CatalogSource;
  catalogJsonUrl: string;
  retailShowPrices: boolean;
  wholesaleMode: WholesaleMode;
  orderRateLimitSeconds: number;
}

const defaultConfig: Partial<BotConfig> = {
  catalogSource: 'static',
  catalogJsonUrl: '',
  retailShowPrices: true,
  wholesaleMode: 'price_on_request',
  orderRateLimitSeconds: 10,
};

export function loadBotConfig(env: NodeJS.ProcessEnv = process.env): BotConfig | null {
  const token = env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) {
    return null;
  }

  const managerChatId =
    (env.MANAGER_CHAT_ID || env.TELEGRAM_MANAGER_CHAT_ID)?.trim() || null;
  const webappUrl = (env.WEBAPP_URL || '').trim() || 'https://t.me/your_bot/app';
  const catalogSource = (env.CATALOG_SOURCE?.trim() || defaultConfig.catalogSource) as CatalogSource;
  if (catalogSource !== 'static' && catalogSource !== 'json_url') {
    throw new Error('CATALOG_SOURCE must be "static" or "json_url"');
  }
  const catalogJsonUrl = (env.CATALOG_JSON_URL || '').trim();
  if (catalogSource === 'json_url' && !catalogJsonUrl) {
    throw new Error('CATALOG_JSON_URL is required when CATALOG_SOURCE=json_url');
  }

  const retailShowPrices = env.RETAIL_SHOW_PRICES !== 'false';
  const wholesaleMode = (env.WHOLESALE_MODE?.trim() || defaultConfig.wholesaleMode) as WholesaleMode;
  if (wholesaleMode !== 'no_prices' && wholesaleMode !== 'price_on_request') {
    throw new Error('WHOLESALE_MODE must be "no_prices" or "price_on_request"');
  }
  const orderRateLimitSeconds = Math.max(
    1,
    parseInt(env.ORDER_RATE_LIMIT_SECONDS || String(defaultConfig.orderRateLimitSeconds), 10) || 10,
  );

  return {
    telegramBotToken: token,
    managerChatId,
    webappUrl,
    catalogSource,
    catalogJsonUrl,
    retailShowPrices,
    wholesaleMode,
    orderRateLimitSeconds,
  };
}
