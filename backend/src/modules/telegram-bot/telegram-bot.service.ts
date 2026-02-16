import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Telegraf, Markup } from 'telegraf';
import { message } from 'telegraf/filters';
import type { Context } from 'telegraf';
import { BotConfig } from './config/bot-config';
import { CatalogService } from './catalog/catalog.service';
import { CatalogProduct } from './catalog/catalog.types';
import { BotSessionService } from './storage/bot-session.service';
import { CartService, type CartLine } from './storage/cart.service';
import { BotOrderService } from './storage/bot-order.service';
import { TelegramBotOrder } from '../../database/entities/telegram-bot-order.entity';
import type { BotSessionState } from '../../database/entities/telegram-bot-session.entity';
import { formatManagerOrderMessage } from './utils/format-order';
import { validatePhone, normalizePhone, parseQuantity } from './utils/validators';

const ITEMS_PER_PAGE = 5;
const PRODUCTS_PER_PAGE = 4;
const CHECKOUT_STEPS = 11; // 0 cart confirm .. 10 payment, then review
const DEV_LOG_CART = process.env.NODE_ENV === 'development';

function devLogCart(op: string, uid: string, chatId: number | undefined, cartCount: number, mainMsgId?: number, extra?: string) {
  if (!DEV_LOG_CART) return;
  const parts = [`[CART ${op}] uid=${uid} chatId=${chatId} items=${cartCount}`];
  if (mainMsgId != null) parts.push(`mainMsgId=${mainMsgId}`);
  if (extra) parts.push(extra);
  if (cartCount === 0 && (op === 'view' || op === 'checkout' || op === 'add_after')) {
    parts.push('| EMPTY! Check session/cart key consistency.');
  }
  console.log(parts.join(' '));
}

@Injectable()
export class TelegramBotService implements OnModuleInit, OnModuleDestroy {
  private bot: Telegraf | null = null;
  private launchHandle: Promise<void> | null = null;

  constructor(
    private readonly config: BotConfig | null,
    private readonly catalog: CatalogService,
    private readonly session: BotSessionService,
    private readonly cartService: CartService,
    private readonly orderService: BotOrderService,
  ) {}

  async onModuleInit() {
    if (!this.config) return;
    this.bot = new Telegraf(this.config.telegramBotToken);
    this.registerHandlers();
    this.launchHandle = this.bot.launch().then(() => {});
    if (this.config && !this.config.managerChatId) {
      console.warn('[TelegramBot] MANAGER_CHAT_ID not set: dry-run mode (manager message will be logged only)');
    }
  }

  async onModuleDestroy() {
    if (this.bot) {
      this.bot.stop('shutdown');
      await this.launchHandle;
    }
  }

  /** Single source of truth: cart/session key = userId (ctx.from.id), NEVER chatId. */
  private getTelegramUserId(ctx: { from?: { id: number }; callbackQuery?: { from?: { id: number } } }): string {
    const id = ctx.from?.id ?? (ctx as any).callbackQuery?.from?.id ?? 0;
    return String(id);
  }

  private getChatId(ctx: Context): number | undefined {
    const msg = (ctx as any).callbackQuery?.message;
    if (msg?.chat) return msg.chat.id;
    return ctx.chat?.id;
  }

  /**
   * Edit the main message (catalog/cart/checkout) or send new if missing/failed.
   * Updates session.mainChatId and mainMessageId so next time we edit the same message.
   * Never sends new message when Telegram returns "message is not modified" (same content).
   */
  private async renderAndEditMainMessage(
    ctx: Context,
    uid: string,
    text: string,
    extra: object,
  ): Promise<void> {
    const state = await this.session.getState(uid);
    let mainChatId = state.mainChatId;
    let mainMessageId = state.mainMessageId;

    // For callback: the message user clicked IS the main message — use it as source of truth
    const cbMsg = (ctx as any).callbackQuery?.message;
    if (cbMsg?.chat?.id != null && cbMsg?.message_id != null) {
      mainChatId = cbMsg.chat.id;
      mainMessageId = cbMsg.message_id;
      if (state.mainChatId !== mainChatId || state.mainMessageId !== mainMessageId) {
        await this.session.updateState(uid, { mainChatId, mainMessageId });
      }
    }

    const chatId = this.getChatId(ctx) ?? mainChatId;
    const opts = { ...extra, parse_mode: 'HTML' as const } as Parameters<Context['telegram']['editMessageText']>[4];

    if (mainChatId != null && mainMessageId != null && chatId === mainChatId) {
      try {
        await ctx.telegram.editMessageText(mainChatId, mainMessageId, undefined, text, opts);
        return;
      } catch (err: any) {
        const msg = err?.message ?? String(err);
        if (msg.includes('not modified') || msg.includes('message is not modified')) {
          return; // same content = success, no new message
        }
        if (DEV_LOG_CART) console.log('[TelegramBot] editMessageText failed', msg);
      }
    }
    const targetChatId = chatId ?? ctx.chat?.id;
    if (targetChatId == null) return;
    const sendOpts = { ...extra, parse_mode: 'HTML' as const } as Parameters<Context['telegram']['sendMessage']>[2];
    const sent = await ctx.telegram.sendMessage(targetChatId, text, sendOpts);
    await this.session.updateState(uid, {
      mainChatId: sent.chat.id,
      mainMessageId: sent.message_id,
    });
  }

  private async sendManagerMessage(text: string): Promise<void> {
    const chatId = this.config?.managerChatId ?? null;
    if (!chatId || !this.bot) {
      console.log('[TelegramBot] [DRY-RUN] Manager message:\n' + text);
      return;
    }
    await this.bot.telegram.sendMessage(chatId, text);
  }

  private mainMenuKeyboard(webappUrl: string) {
    return Markup.keyboard(
      [
        [Markup.button.text('🛒 Каталог'), Markup.button.text('🧺 Корзина')],
        [Markup.button.text('✅ Оформить заказ'), Markup.button.text('🏷 Опт')],
        [Markup.button.text('ℹ️ Доставка / Оплата'), Markup.button.text('📞 Контакты')],
        [Markup.button.webApp('🌐 Открыть мини-приложение', webappUrl)],
      ] as any,
      { resize_keyboard: true } as any,
    );
  }

  private backToCatalogKeyboard() {
    return Markup.inlineKeyboard([ [ Markup.button.callback('🔙 Назад в каталог', 'back_catalog') ] ]);
  }

  private registerHandlers() {
    if (!this.bot || !this.config) return;
    const bot = this.bot;
    const config = this.config;

    bot.start(async (ctx) => {
      const uid = this.getTelegramUserId(ctx);
      await this.session.updateState(uid, { step: 'main', isWholesale: false });
      const sent = await ctx.reply(
        'Добро пожаловать! Выберите действие:',
        this.mainMenuKeyboard(config.webappUrl),
      );
      await this.session.updateState(uid, {
        mainChatId: sent.chat.id,
        mainMessageId: sent.message_id,
      });
    });

    bot.hears('🛒 Каталог', async (ctx) => {
      const uid = this.getTelegramUserId(ctx);
      await this.session.updateState(uid, { step: 'catalog', searchQuery: undefined });
      const categories = await this.catalog.getCategories();
      const rows = categories.map((c) => [Markup.button.callback(c.name, `cat:${c.id}`)]);
      rows.push(
        [Markup.button.callback('🔎 Поиск', 'search_btn')],
        [Markup.button.callback('🔙 Главное меню', 'back_main')],
      );
      await this.renderAndEditMainMessage(
        ctx,
        uid,
        'Выберите категорию:',
        Markup.inlineKeyboard(rows),
      );
    });

    bot.hears('🏷 Опт', async (ctx) => {
      const uid = this.getTelegramUserId(ctx);
      await this.session.updateState(uid, { isWholesale: true, step: 'main' });
      await this.renderAndEditMainMessage(ctx, uid, 'Режим «Опт» включён. Цены по запросу.', Markup.inlineKeyboard([
        [Markup.button.callback('🛒 Каталог', 'back_catalog'), Markup.button.callback('🧺 Корзина', 'view_cart')],
        [Markup.button.callback('✅ Оформить заказ', 'cart_checkout')],
        [Markup.button.callback('ℹ️ Доставка / Оплата', 'info_delivery')],
        [Markup.button.callback('🔙 Закрыть', 'back_main')],
      ]));
    });

    bot.hears('🧺 Корзина', async (ctx) => {
      const uid = this.getTelegramUserId(ctx);
      const chatId = this.getChatId(ctx);
      const cart = await this.cartService.getCart(uid);
      const state = await this.session.getState(uid);
      devLogCart('view', uid, chatId, cart.length, state.mainMessageId);
      await this.session.updateState(uid, { step: 'cart' });
      if (cart.length === 0) {
        await this.renderAndEditMainMessage(ctx, uid, 'Корзина пуста. Добавьте товары из каталога.', Markup.inlineKeyboard([
          [Markup.button.callback('🛒 В каталог', 'back_catalog')],
          [Markup.button.callback('🔙 Главное меню', 'back_main')],
        ]));
        return;
      }
      const lines = cart.map(
        (i: CartLine) =>
          `• ${i.name} — ${i.quantity} ${i.unit === 'kg' ? 'кг' : 'шт'}` +
          (config.retailShowPrices && !state.isWholesale && i.retailPriceRub != null
            ? ` × ${i.retailPriceRub} ₽`
            : ''),
      );
      let total = 0;
      if (config.retailShowPrices && !state.isWholesale) {
        total = cart.reduce((s: number, i: CartLine) => s + (i.quantity * (i.retailPriceRub ?? 0)), 0);
      }
      let text = '🧺 Корзина:\n\n' + lines.join('\n');
      if (total > 0) text += '\n\nИтого: ' + total.toFixed(0) + ' ₽';
      const keyboard = Markup.inlineKeyboard([
        [Markup.button.callback('✅ Оформить заказ', 'cart_checkout')],
        [Markup.button.callback('🧹 Очистить корзину', 'cart_clear')],
        [Markup.button.callback('⬅️ Назад в каталог', 'back_catalog')],
        [Markup.button.callback('🔙 Главное меню', 'back_main')],
      ]);
      await this.renderAndEditMainMessage(ctx, uid, text, keyboard);
    });

    bot.hears('✅ Оформить заказ', async (ctx) => {
      const uid = this.getTelegramUserId(ctx);
      const cart = await this.cartService.getCart(uid);
      if (cart.length === 0) {
        await this.renderAndEditMainMessage(ctx, uid, 'Корзина пуста. Добавьте товары из каталога.', Markup.inlineKeyboard([
          [Markup.button.callback('🛒 В каталог', 'back_catalog')],
          [Markup.button.callback('🔙 Главное меню', 'back_main')],
        ]));
        return;
      }
      const state = await this.session.getState(uid);
      const checkout = state.checkout ?? {};
      const idempotencyKey = checkout.idempotencyKey ?? `bot:${uid}:${Date.now()}`;
      await this.session.updateState(uid, {
        step: 'checkout',
        checkoutStep: 0,
        checkout: { ...checkout, idempotencyKey },
      });
      await this.showCheckoutStep(ctx, uid, 0);
    });

    bot.hears('ℹ️ Доставка / Оплата', async (ctx) => {
      const uid = this.getTelegramUserId(ctx);
      await this.showDeliveryPaymentInfo(ctx, uid);
    });

    bot.hears('📞 Контакты', async (ctx) => {
      const uid = this.getTelegramUserId(ctx);
      await this.renderAndEditMainMessage(ctx, uid, 'Связь с менеджером — через заявку или в чат поддержки.', Markup.inlineKeyboard([
        [Markup.button.callback('🛒 Каталог', 'back_catalog'), Markup.button.callback('🧺 Корзина', 'view_cart')],
        [Markup.button.callback('🔙 Главное меню', 'back_main')],
      ]));
    });

    bot.action(/^search_btn$/, async (ctx) => {
      await ctx.answerCbQuery();
      const uid = this.getTelegramUserId(ctx);
      await this.session.updateState(uid, { step: 'search', searchQuery: undefined });
      await this.renderAndEditMainMessage(
        ctx,
        uid,
        '🔎 <b>Поиск товара</b>\n\nНапишите название товара, например: <i>сибас</i>',
        Markup.inlineKeyboard([
          [Markup.button.callback('🔙 К категориям', 'back_catalog')],
          [Markup.button.callback('🔙 Главное меню', 'back_main')],
        ]),
      );
    });

    bot.action(/^back_main$/, async (ctx) => {
      await ctx.answerCbQuery();
      const uid = this.getTelegramUserId(ctx);
      await this.session.updateState(uid, { step: 'main', searchQuery: undefined });
      await this.renderAndEditMainMessage(ctx, uid, 'Главное меню. Выберите действие:', Markup.inlineKeyboard([
        [Markup.button.callback('🛒 Каталог', 'back_catalog'), Markup.button.callback('🧺 Корзина', 'view_cart')],
        [Markup.button.callback('✅ Оформить заказ', 'cart_checkout')],
        [Markup.button.callback('ℹ️ Доставка / Оплата', 'info_delivery')],
        [Markup.button.callback('🔙 Закрыть', 'back_main')],
      ]));
    });

    bot.action(/^view_cart$/, async (ctx) => {
      await ctx.answerCbQuery();
      const uid = this.getTelegramUserId(ctx);
      const chatId = this.getChatId(ctx);
      const cart = await this.cartService.getCart(uid);
      const state = await this.session.getState(uid);
      devLogCart('view', uid, chatId, cart.length, state.mainMessageId);
      await this.session.updateState(uid, { step: 'cart' });
      if (cart.length === 0) {
        await this.renderAndEditMainMessage(ctx, uid, 'Корзина пуста.', Markup.inlineKeyboard([
          [Markup.button.callback('🛒 Каталог', 'back_catalog')],
          [Markup.button.callback('🔙 Главное меню', 'back_main')],
        ]));
        return;
      }
      const lines = cart.map((i: CartLine) =>
        `• ${i.name} — ${i.quantity} ${i.unit === 'kg' ? 'кг' : 'шт'}` +
        (config.retailShowPrices && !state.isWholesale && i.retailPriceRub != null ? ` × ${i.retailPriceRub} ₽` : ''),
      );
      let total = 0;
      if (config.retailShowPrices && !state.isWholesale) {
        total = cart.reduce((s: number, i: CartLine) => s + (i.quantity * (i.retailPriceRub ?? 0)), 0);
      }
      let text = '🧺 Корзина:\n\n' + lines.join('\n');
      if (total > 0) text += '\n\nИтого: ' + total.toFixed(0) + ' ₽';
      await this.renderAndEditMainMessage(ctx, uid, text, Markup.inlineKeyboard([
        [Markup.button.callback('✅ Оформить заказ', 'cart_checkout')],
        [Markup.button.callback('🧹 Очистить корзину', 'cart_clear')],
        [Markup.button.callback('⬅️ Назад в каталог', 'back_catalog')],
        [Markup.button.callback('🔙 Главное меню', 'back_main')],
      ]));
    });

    bot.action(/^info_delivery$/, async (ctx) => {
      await ctx.answerCbQuery();
      const uid = this.getTelegramUserId(ctx);
      await this.showDeliveryPaymentInfo(ctx, uid);
    });

    bot.action(/^back_catalog$/, async (ctx) => {
      await ctx.answerCbQuery();
      const uid = this.getTelegramUserId(ctx);
      await this.session.updateState(uid, { step: 'catalog', searchQuery: undefined });
      const categories = await this.catalog.getCategories();
      const rows = categories.map((c) => [Markup.button.callback(c.name, `cat:${c.id}`)]);
      rows.push(
        [Markup.button.callback('🔎 Поиск', 'search_btn')],
        [Markup.button.callback('🔙 Главное меню', 'back_main')],
      );
      await this.renderAndEditMainMessage(ctx, uid, 'Выберите категорию:', Markup.inlineKeyboard(rows));
    });

    bot.action(/^cat:(.+)$/, async (ctx) => {
      await ctx.answerCbQuery();
      const categoryId = (ctx.match as string[])[1];
      const uid = this.getTelegramUserId(ctx);
      await this.session.updateState(uid, { step: 'category', categoryId, categoryPage: 0 });
      await this.replyProductList(ctx, uid, categoryId, 0);
    });

    bot.action(/^page_cat:(.+):(\d+)$/, async (ctx) => {
      await ctx.answerCbQuery();
      const [, categoryId, pageStr] = (ctx.match as string[]);
      const page = parseInt(pageStr, 10) || 0;
      const uid = this.getTelegramUserId(ctx);
      await this.session.updateState(uid, { categoryPage: page });
      await this.replyProductList(ctx, uid, categoryId, page);
    });

    bot.action(/^prod:(.+)$/, async (ctx) => {
      await ctx.answerCbQuery();
      const productId = (ctx.match as string[])[1];
      const uid = this.getTelegramUserId(ctx);
      const product = await this.catalog.getProduct(productId);
      if (!product) {
        await this.renderAndEditMainMessage(ctx, uid, 'Товар не найден.', Markup.inlineKeyboard([
          [Markup.button.callback('🔙 Назад в каталог', 'back_catalog')],
        ]));
        return;
      }
      await this.session.updateState(uid, { step: 'product', productId });
      await this.replyProductCard(ctx, uid, product);
    });

    bot.action(/^page_prod:(.+):(\d+)$/, async (ctx) => {
      await ctx.answerCbQuery();
      const [, categoryId, pageStr] = (ctx.match as string[]);
      const page = parseInt(pageStr, 10) || 0;
      const uid = this.getTelegramUserId(ctx);
      await this.replyProductList(ctx, uid, categoryId, page);
    });

    bot.action(/^add:(.+)$/, async (ctx) => {
      await ctx.answerCbQuery();
      const productId = (ctx.match as string[])[1];
      const uid = this.getTelegramUserId(ctx);
      const chatId = this.getChatId(ctx);
      const product = await this.catalog.getProduct(productId);
      if (!product) return;
      const state = await this.session.getState(uid);
      const qty = product.unit === 'pcs' ? 1 : 0.1;
      const cart = await this.cartService.addItem(uid, productId, qty, {
        name: product.name,
        unit: product.unit,
        retailPriceRub: config.retailShowPrices && !state.isWholesale ? product.retailPriceRub : undefined,
      });
      devLogCart('add_after', uid, chatId, cart.length, state.mainMessageId, `productId=${productId}`);
      await this.session.updateState(uid, { step: 'product', productId });
      await this.replyProductCard(ctx, uid, product, cart);
    });

    bot.action(/^dec:(.+)$/, async (ctx) => {
      await ctx.answerCbQuery();
      const productId = (ctx.match as string[])[1];
      const uid = this.getTelegramUserId(ctx);
      const product = await this.catalog.getProduct(productId);
      if (!product) return;
      const state = await this.session.getState(uid);
      const step = product.unit === 'pcs' ? 1 : 0.1;
      const cart = await this.cartService.addItem(uid, productId, -step, {
        name: product.name,
        unit: product.unit,
        retailPriceRub: config.retailShowPrices && !state.isWholesale ? product.retailPriceRub : undefined,
      });
      await this.session.updateState(uid, { step: 'product', productId });
      await this.replyProductCard(ctx, uid, product, cart);
    });

    bot.action(/^qty:(.+)$/, async (ctx) => {
      await ctx.answerCbQuery();
      const productId = (ctx.match as string[])[1];
      const uid = this.getTelegramUserId(ctx);
      await this.session.updateState(uid, { step: 'qty_input', productId });
      const product = await this.catalog.getProduct(productId);
      const hint = product?.unit === 'pcs' ? 'Введите целое число (шт)' : 'Введите количество (кг), например 1.5';
      await this.renderAndEditMainMessage(ctx, uid, hint + '\n\nИли нажмите «🗑 Убрать из корзины».', Markup.inlineKeyboard([
        [Markup.button.callback('🗑 Убрать из корзины', `del:${productId}`)],
        [Markup.button.callback('🔙 Назад', `prod:${productId}`)],
      ]));
    });

    bot.action(/^del:(.+)$/, async (ctx) => {
      await ctx.answerCbQuery();
      const productId = (ctx.match as string[])[1];
      const uid = this.getTelegramUserId(ctx);
      await this.cartService.removeItem(uid, productId);
      await this.session.updateState(uid, { step: 'category', productId: undefined });
      const state = await this.session.getState(uid);
      const product = await this.catalog.getProduct(productId);
      const categoryId = product?.categoryId;
      if (categoryId) await this.replyProductList(ctx, uid, categoryId, state.categoryPage ?? 0);
      else await this.renderAndEditMainMessage(ctx, uid, 'Товар убран из корзины.', Markup.inlineKeyboard([
        [Markup.button.callback('🛒 Каталог', 'back_catalog')],
        [Markup.button.callback('🔙 Главное меню', 'back_main')],
      ]));
    });

    bot.action(/^cart_clear$/, async (ctx) => {
      await ctx.answerCbQuery();
      const uid = this.getTelegramUserId(ctx);
      await this.renderAndEditMainMessage(ctx, uid, 'Очистить корзину?', Markup.inlineKeyboard([
        [Markup.button.callback('✅ Да, очистить', 'cart_clear_confirm'), Markup.button.callback('❌ Нет', 'view_cart')],
      ]));
    });

    bot.action(/^cart_clear_confirm$/, async (ctx) => {
      await ctx.answerCbQuery();
      const uid = this.getTelegramUserId(ctx);
      await this.cartService.clearCart(uid);
      await this.renderAndEditMainMessage(ctx, uid, 'Корзина очищена.', Markup.inlineKeyboard([
        [Markup.button.callback('🛒 В каталог', 'back_catalog')],
        [Markup.button.callback('🔙 Главное меню', 'back_main')],
      ]));
    });

    bot.action(/^cart_checkout$/, async (ctx) => {
      await ctx.answerCbQuery();
      const uid = this.getTelegramUserId(ctx);
      const chatId = this.getChatId(ctx);
      const cart = await this.cartService.getCart(uid);
      const state = await this.session.getState(uid);
      devLogCart('checkout', uid, chatId, cart.length, state.mainMessageId);
      if (cart.length === 0) {
        await this.renderAndEditMainMessage(ctx, uid, 'Корзина пуста. Добавьте товары из каталога.', Markup.inlineKeyboard([
          [Markup.button.callback('🛒 В каталог', 'back_catalog')],
          [Markup.button.callback('🔙 Главное меню', 'back_main')],
        ]));
        return;
      }
      const checkout = state.checkout ?? {};
      const idempotencyKey = checkout.idempotencyKey ?? `bot:${uid}:${Date.now()}`;
      await this.session.updateState(uid, { step: 'checkout', checkoutStep: 0, checkout: { ...checkout, idempotencyKey } });
      await this.showCheckoutStep(ctx, uid, 0);
    });

    bot.action(/^checkout_step:(\d+)$/, async (ctx) => {
      await ctx.answerCbQuery();
      const step = parseInt((ctx.match as string[])[1], 10);
      const uid = this.getTelegramUserId(ctx);
      await this.showCheckoutStep(ctx, uid, step);
    });

    bot.action(/^checkout_skip_comment$/, async (ctx) => {
      await ctx.answerCbQuery();
      const uid = this.getTelegramUserId(ctx);
      const state = await this.session.getState(uid);
      await this.session.updateState(uid, { checkout: { ...state.checkout, orderComment: '' } });
      await this.showCheckoutStep(ctx, uid, 10);
    });

    bot.action(/^checkout_type:(.+)$/, async (ctx) => {
      await ctx.answerCbQuery();
      const customerType = (ctx.match as string[])[1];
      const uid = this.getTelegramUserId(ctx);
      const state = await this.session.getState(uid);
      await this.session.updateState(uid, { checkout: { ...state.checkout, customerType: customerType as 'retail' | 'wholesale' } });
      await this.showCheckoutStep(ctx, uid, 2);
    });

    bot.on(message('text'), async (ctx) => {
      const uid = this.getTelegramUserId(ctx);
      const state = await this.session.getState(uid);
      const text = (ctx.message as { text?: string }).text?.trim() ?? '';

      if (state.step === 'qty_input' && state.productId) {
        const product = await this.catalog.getProduct(state.productId);
        if (!product) {
          await this.session.updateState(uid, { step: 'category' });
          return;
        }
        const result = parseQuantity(text, product.unit);
        if (!result.ok) {
          await this.renderAndEditMainMessage(ctx, uid, result.error, Markup.inlineKeyboard([
            [Markup.button.callback('🗑 Убрать из корзины', `del:${state.productId}`)],
            [Markup.button.callback('🔙 Назад', `prod:${state.productId}`)],
          ]));
          return;
        }
        const line = {
          name: product.name,
          unit: product.unit,
          retailPriceRub: config.retailShowPrices && !state.isWholesale ? product.retailPriceRub : undefined,
        };
        const cart = result.value <= 0
          ? await this.cartService.removeItem(uid, state.productId)
          : await this.cartService.setQty(uid, state.productId, result.value, line);
        await this.session.updateState(uid, { step: 'product' });
        await this.replyProductCard(ctx, uid, product, cart);
        return;
      }

      const checkoutStep = state.checkoutStep ?? 0;
      const isCheckoutInput = state.step === 'checkout' && state.checkout && checkoutStep >= 2 && checkoutStep <= 9;
      if (isCheckoutInput) {
        const ch = state.checkout!;
        if (checkoutStep === 2) {
          await this.session.updateState(uid, { checkout: { ...ch, company: text } });
          await this.showCheckoutStep(ctx, uid, 3);
          return;
        }
        if (checkoutStep === 3) {
          await this.session.updateState(uid, { checkout: { ...ch, contactPerson: text } });
          await this.showCheckoutStep(ctx, uid, 4);
          return;
        }
        if (checkoutStep === 4) {
          if (!validatePhone(text)) {
            await this.renderAndEditMainMessage(ctx, uid, 'Неверный формат. Введите телефон, например +7 999 123-45-67', Markup.inlineKeyboard([
              [Markup.button.callback('⬅️ Назад', 'checkout_step:3')],
            ]));
            return;
          }
          await this.session.updateState(uid, { checkout: { ...ch, phone: normalizePhone(text) } });
          await this.showCheckoutStep(ctx, uid, 5);
          return;
        }
        if (checkoutStep === 5) {
          await this.session.updateState(uid, { checkout: { ...ch, address: text } });
          await this.showCheckoutStep(ctx, uid, 6);
          return;
        }
        if (checkoutStep === 6) {
          await this.session.updateState(uid, { checkout: { ...ch, workingHours: text } });
          await this.showCheckoutStep(ctx, uid, 7);
          return;
        }
        if (checkoutStep === 7) {
          await this.session.updateState(uid, { checkout: { ...ch, deliveryTime: text } });
          await this.showCheckoutStep(ctx, uid, 8);
          return;
        }
        if (checkoutStep === 8) {
          await this.session.updateState(uid, { checkout: { ...ch, commentCourier: text } });
          await this.showCheckoutStep(ctx, uid, 9);
          return;
        }
        if (checkoutStep === 9) {
          await this.session.updateState(uid, { checkout: { ...ch, orderComment: text } });
          await this.showCheckoutStep(ctx, uid, 10);
          return;
        }
      }

      if (state.step === 'search' || ((!state.step || state.step === 'main' || state.step === 'catalog' || state.step === 'category') && text && !text.startsWith('/'))) {
        const query = text.toLowerCase().trim().replace(/ё/g, 'е');
        if (query.length > 0) {
          await this.session.updateState(uid, { step: 'search', searchQuery: query });
          const products = await this.catalog.searchProducts(text, 5);
          if (products.length === 0) {
            await this.renderAndEditMainMessage(ctx, uid, `По запросу «${text}» ничего не найдено. Попробуйте другое название.`, Markup.inlineKeyboard([
              [Markup.button.callback('🔙 Сбросить поиск', 'back_catalog')],
              [Markup.button.callback('🔙 Главное меню', 'back_main')],
            ]));
            return;
          }
          const cart = await this.cartService.getCart(uid);
          const lines = products.map((p) => {
            const line = cart.find((i) => i.productId === p.id);
            const q = line?.quantity ?? 0;
            return `• <b>${p.name}</b> — в корзине: ${q} ${p.unit === 'kg' ? 'кг' : 'шт'}`;
          });
          const body = '🔎 Нашёл:\n\n' + lines.join('\n');
          const rows = products.slice(0, 3).map((p) => [Markup.button.callback(p.name.slice(0, 30), `prod:${p.id}`)]);
          rows.push([Markup.button.callback('🔙 Сбросить поиск', 'back_catalog')], [Markup.button.callback('🔙 Главное меню', 'back_main')]);
          await this.renderAndEditMainMessage(ctx, uid, body, Markup.inlineKeyboard(rows));
        }
        return;
      }

      if (!state.step || state.step === 'main') {
        await this.renderAndEditMainMessage(ctx, uid, 'Главное меню. Выберите действие:', Markup.inlineKeyboard([
          [Markup.button.callback('🛒 Каталог', 'back_catalog'), Markup.button.callback('🧺 Корзина', 'view_cart')],
          [Markup.button.callback('✅ Оформить заказ', 'cart_checkout')],
          [Markup.button.callback('ℹ️ Доставка / Оплата', 'info_delivery')],
          [Markup.button.callback('🔙 Закрыть', 'back_main')],
        ]));
      }
    });

    bot.action(/^time:(.+)$/, async (ctx) => {
      await ctx.answerCbQuery();
      const value = (ctx.match as string[])[1];
      const uid = this.getTelegramUserId(ctx);
      const state = await this.session.getState(uid);
      const ch = state.checkout ?? {};
      if (value === 'manual') {
        await this.session.updateState(uid, { checkout: { ...ch }, checkoutStep: 7 });
        const cart = await this.cartService.getCart(uid);
        const cartBlock = '🛒 Корзина:\n' + this.cartSummaryLines(cart, state.isWholesale ?? false).join('\n');
        await this.renderAndEditMainMessage(ctx, uid, cartBlock + '\n\n<b>Шаг 7.</b> Введите удобное время доставки текстом:', Markup.inlineKeyboard([
          [Markup.button.callback('⬅️ Назад', 'checkout_step:6')],
        ]));
      } else {
        await this.session.updateState(uid, { checkout: { ...ch, deliveryTime: value } });
        await this.showCheckoutStep(ctx, uid, 8);
      }
    });

    bot.action(/^pay:(.+)$/, async (ctx) => {
      await ctx.answerCbQuery();
      const paymentMethod = (ctx.match as string[])[1];
      const uid = this.getTelegramUserId(ctx);
      const state = await this.session.getState(uid);
      await this.session.updateState(uid, { checkout: { ...state.checkout, paymentMethod } });
      await this.showConfirmation(ctx, uid);
    });

    bot.action(/^confirm_submit$/, async (ctx) => {
      await ctx.answerCbQuery();
      const uid = this.getTelegramUserId(ctx);
      const state = await this.session.getState(uid);
      const cart = await this.cartService.getCart(uid);
      const ch = state.checkout ?? {};
      if (cart.length === 0 || !ch.phone) {
        await this.renderAndEditMainMessage(ctx, uid, 'Заполните все поля заказа.', Markup.inlineKeyboard([
          [Markup.button.callback('✏️ Изменить данные', 'confirm_edit')],
          [Markup.button.callback('🛑 Отменить', 'confirm_cancel')],
        ]));
        return;
      }

      const idempotencyKey = state.checkout?.idempotencyKey ?? `bot:${uid}:${Date.now()}`;
      const existing = await this.orderService.findByIdempotencyKey(uid, idempotencyKey);
      if (existing) {
        await this.renderAndEditMainMessage(ctx, uid, `Заявка уже отправлена: ${existing.orderNumber}.`, Markup.inlineKeyboard([
          [Markup.button.callback('🛒 Новый заказ', 'back_main')],
          [Markup.button.webApp('🌐 Мини-приложение', config.webappUrl)],
        ]));
        return;
      }

      const lastOrder = await this.orderService.getLastOrderByUser(uid);
      if (lastOrder) {
        const sec = (Date.now() - lastOrder.createdAt.getTime()) / 1000;
        if (sec < config.orderRateLimitSeconds) {
          await this.renderAndEditMainMessage(ctx, uid, `Подождите ${Math.ceil(config.orderRateLimitSeconds - sec)} сек. перед следующей заявкой.`, Markup.inlineKeyboard([
            [Markup.button.callback('⬅️ Назад', 'checkout_step:11')],
          ]));
          return;
        }
      }

      const totalRub =
        config.retailShowPrices && state.checkout?.customerType !== 'wholesale'
          ? cart.reduce((s: number, i: CartLine) => s + i.quantity * (i.retailPriceRub ?? 0), 0)
          : null;

      const order = await this.orderService.create({
        telegramUserId: uid,
        customerType: state.checkout?.customerType ?? 'retail',
        name: ch.contactPerson ?? ch.name ?? null,
        company: ch.company ?? null,
        phone: ch.phone ?? null,
        address: ch.address ?? null,
        deliveryTime: ch.deliveryTime ?? null,
        workingHours: ch.workingHours ?? null,
        commentCourier: ch.commentCourier ?? null,
        orderComment: ch.orderComment ?? null,
        paymentMethod: ch.paymentMethod ?? null,
        items: cart.map((i: CartLine) => ({
          productId: i.productId,
          name: i.name,
          unit: i.unit,
          quantity: i.quantity,
          retailPriceRub: i.retailPriceRub,
        })),
        totalRub,
        idempotencyKey,
      });

      const wholesaleNoPrices =
        config.wholesaleMode === 'no_prices' && order.customerType === 'wholesale';
      const telegramUsername = (ctx.from as { username?: string })?.username;
      const managerText = formatManagerOrderMessage(order, { wholesaleNoPrices, telegramUsername });
      await this.sendManagerMessage(managerText);

      await this.cartService.clearCart(uid);
      await this.session.updateState(uid, { step: 'main', checkout: {}, checkoutStep: undefined });

      const confirmKeyboard = Markup.inlineKeyboard([
        [Markup.button.callback('🛒 Новый заказ', 'back_main')],
        [Markup.button.callback('🧺 Корзина', 'cart_after_submit')],
        [Markup.button.webApp('🌐 Мини-приложение', config.webappUrl)],
      ]);
      await this.renderAndEditMainMessage(
        ctx,
        uid,
        `Заявка принята: ${order.orderNumber}. Менеджер свяжется с вами.`,
        confirmKeyboard,
      );
    });

    bot.action(/^confirm_edit$/, async (ctx) => {
      await ctx.answerCbQuery();
      const uid = this.getTelegramUserId(ctx);
      await this.session.updateState(uid, { checkout: { ...(await this.session.getState(uid)).checkout } });
      await this.showCheckoutStep(ctx, uid, 1);
    });

    bot.action(/^confirm_cancel$/, async (ctx) => {
      await ctx.answerCbQuery();
      const uid = this.getTelegramUserId(ctx);
      await this.session.updateState(uid, { step: 'main', checkoutStep: undefined });
      await this.renderAndEditMainMessage(ctx, uid, 'Оформление отменено.', Markup.inlineKeyboard([
        [Markup.button.callback('🛒 Каталог', 'back_catalog')],
        [Markup.button.callback('🔙 Главное меню', 'back_main')],
      ]));
    });

    bot.action(/^cart_after_submit$/, async (ctx) => {
      await ctx.answerCbQuery();
      const uid = this.getTelegramUserId(ctx);
      const cart = await this.cartService.getCart(uid);
      await this.session.updateState(uid, { step: 'cart' });
      if (cart.length === 0) {
        await this.renderAndEditMainMessage(ctx, uid, 'Корзина пуста.', Markup.inlineKeyboard([
          [Markup.button.callback('🛒 В каталог', 'back_catalog')],
          [Markup.button.callback('🔙 Главное меню', 'back_main')],
        ]));
        return;
      }
      const lines = cart.map((i: CartLine) => `• ${i.name} — ${i.quantity} ${i.unit === 'kg' ? 'кг' : 'шт'}`);
      await this.renderAndEditMainMessage(ctx, uid, '🧺 Корзина:\n\n' + lines.join('\n'), Markup.inlineKeyboard([
        [Markup.button.callback('✅ Оформить заказ', 'cart_checkout')],
        [Markup.button.callback('🔙 Назад в каталог', 'back_catalog')],
        [Markup.button.callback('🔙 Главное меню', 'back_main')],
      ]));
    });

    bot.command('debug_cart', async (ctx) => {
      const uid = this.getTelegramUserId(ctx);
      const chatId = this.getChatId(ctx);
      const state = await this.session.getState(uid);
      const cart = await this.cartService.getCart(uid);
      const lines = cart.map((i) => `  • ${i.productId}: ${i.quantity} ${i.unit}`);
      const text = [
        '🔧 <b>debug_cart</b>',
        `userId: ${uid}`,
        `chatId: ${chatId ?? '—'}`,
        `mainChatId: ${state.mainChatId ?? '—'}`,
        `mainMessageId: ${state.mainMessageId ?? '—'}`,
        `cart items: ${cart.length}`,
        cart.length > 0 ? `\n${lines.join('\n')}` : '',
      ].join('\n');
      await ctx.reply(text, { parse_mode: 'HTML' });
    });

    // Optional manager commands
    bot.command('status', async (ctx) => {
      const chatId = String(ctx.chat?.id ?? '');
      if (config.managerChatId && chatId !== config.managerChatId) return;
      const args = ctx.message.text.split(/\s+/).slice(1);
      if (args.length < 2) {
        await ctx.reply('Использование: /status WS-YYYYMMDD-XXXX confirmed');
        return;
      }
      const [orderNum, status] = args;
      const order = await this.orderService.findByOrderNumber(orderNum);
      if (!order) {
        await ctx.reply(`Заказ ${orderNum} не найден.`);
        return;
      }
      await this.orderService.updateStatus(orderNum, status);
      await ctx.reply(`Статус ${orderNum} обновлён на: ${status}`);
    });

    bot.command('order', async (ctx) => {
      const chatId = String(ctx.chat?.id ?? '');
      if (config.managerChatId && chatId !== config.managerChatId) return;
      const args = ctx.message.text.split(/\s+/).slice(1);
      if (args.length < 1) {
        await ctx.reply('Использование: /order WS-YYYYMMDD-XXXX');
        return;
      }
      const order = await this.orderService.findByOrderNumber(args[0]);
      if (!order) {
        await ctx.reply(`Заказ ${args[0]} не найден.`);
        return;
      }
      const text = formatManagerOrderMessage(order, {
        wholesaleNoPrices: config.wholesaleMode === 'no_prices',
      });
      await ctx.reply(text);
    });
  }

  private cartSummaryLines(cart: CartLine[], isWholesale: boolean): string[] {
    const lines = cart.map((i) =>
      `• ${i.name} — ${i.quantity} ${i.unit === 'kg' ? 'кг' : 'шт'}` +
      (this.config?.retailShowPrices && !isWholesale && i.retailPriceRub != null ? ` × ${i.retailPriceRub} ₽` : ''),
    );
    if (this.config?.retailShowPrices && !isWholesale) {
      const total = cart.reduce((s, i) => s + i.quantity * (i.retailPriceRub ?? 0), 0);
      if (total > 0) lines.push('', `Итого: ${total.toFixed(0)} ₽`);
    }
    return lines;
  }

  private async showCheckoutStep(ctx: Context, uid: string, stepIndex: number): Promise<void> {
    const state = await this.session.getState(uid);
    const cart = await this.cartService.getCart(uid);
    const ch = state.checkout ?? {};
    const cartBlock = '🛒 Корзина:\n' + this.cartSummaryLines(cart, state.isWholesale ?? false).join('\n');

    if (stepIndex === 0) {
      const text = cartBlock + '\n\n✅ Подтвердите корзину и нажмите «Продолжить».';
      await this.session.updateState(uid, { checkoutStep: 0 });
      await this.renderAndEditMainMessage(ctx, uid, text, Markup.inlineKeyboard([
        [Markup.button.callback('Продолжить', 'checkout_step:1')],
        [Markup.button.callback('⬅️ Назад', 'view_cart')],
      ]));
      return;
    }
    if (stepIndex === 1) {
      const text = cartBlock + '\n\n<b>Шаг 1.</b> Тип клиента:';
      await this.session.updateState(uid, { checkoutStep: 1 });
      await this.renderAndEditMainMessage(ctx, uid, text, Markup.inlineKeyboard([
        [Markup.button.callback('Розница', 'checkout_type:retail'), Markup.button.callback('Опт', 'checkout_type:wholesale')],
        [Markup.button.callback('⬅️ Назад', 'checkout_step:0')],
      ]));
      return;
    }
    if (stepIndex === 2) {
      const text = cartBlock + '\n\n<b>Шаг 2.</b> Название компании или ресторана (текстом):';
      await this.session.updateState(uid, { checkoutStep: 2 });
      await this.renderAndEditMainMessage(ctx, uid, text, Markup.inlineKeyboard([
        [Markup.button.callback('⬅️ Назад', 'checkout_step:1')],
      ]));
      return;
    }
    if (stepIndex === 3) {
      const text = cartBlock + '\n\n<b>Шаг 3.</b> Контактное лицо (ФИО):';
      await this.session.updateState(uid, { checkoutStep: 3 });
      await this.renderAndEditMainMessage(ctx, uid, text, Markup.inlineKeyboard([
        [Markup.button.callback('⬅️ Назад', 'checkout_step:2')],
      ]));
      return;
    }
    if (stepIndex === 4) {
      const text = cartBlock + '\n\n<b>Шаг 4.</b> Телефон (+7…):';
      await this.session.updateState(uid, { checkoutStep: 4 });
      await this.renderAndEditMainMessage(ctx, uid, text, Markup.inlineKeyboard([
        [Markup.button.callback('⬅️ Назад', 'checkout_step:3')],
      ]));
      return;
    }
    if (stepIndex === 5) {
      const text = cartBlock + '\n\n<b>Шаг 5.</b> Адрес доставки:';
      await this.session.updateState(uid, { checkoutStep: 5 });
      await this.renderAndEditMainMessage(ctx, uid, text, Markup.inlineKeyboard([
        [Markup.button.callback('⬅️ Назад', 'checkout_step:4')],
      ]));
      return;
    }
    if (stepIndex === 6) {
      const text = cartBlock + '\n\n<b>Шаг 6.</b> Время работы (например: с 11:00 до 23:00):';
      await this.session.updateState(uid, { checkoutStep: 6 });
      await this.renderAndEditMainMessage(ctx, uid, text, Markup.inlineKeyboard([
        [Markup.button.callback('⬅️ Назад', 'checkout_step:5')],
      ]));
      return;
    }
    if (stepIndex === 7) {
      const text = cartBlock + '\n\n<b>Шаг 7.</b> Желаемое время доставки:';
      await this.session.updateState(uid, { checkoutStep: 7 });
      await this.renderAndEditMainMessage(ctx, uid, text, Markup.inlineKeyboard([
        [Markup.button.callback('Сегодня', 'time:Сегодня'), Markup.button.callback('Завтра', 'time:Завтра')],
        [Markup.button.callback('Утро', 'time:Утро'), Markup.button.callback('День', 'time:День'), Markup.button.callback('Вечер', 'time:Вечер')],
        [Markup.button.callback('Напишу вручную', 'time:manual')],
        [Markup.button.callback('⬅️ Назад', 'checkout_step:6')],
      ]));
      return;
    }
    if (stepIndex === 8) {
      const text = cartBlock + '\n\n<b>Шаг 8.</b> Как заехать / парковка (комментарий для курьера):';
      await this.session.updateState(uid, { checkoutStep: 8 });
      await this.renderAndEditMainMessage(ctx, uid, text, Markup.inlineKeyboard([
        [Markup.button.callback('⬅️ Назад', 'checkout_step:7')],
      ]));
      return;
    }
    if (stepIndex === 9) {
      const text = cartBlock + '\n\n<b>Шаг 9.</b> Комментарий к заказу (или нажмите «Пропустить»):';
      await this.session.updateState(uid, { checkoutStep: 9 });
      await this.renderAndEditMainMessage(ctx, uid, text, Markup.inlineKeyboard([
        [Markup.button.callback('Пропустить', 'checkout_skip_comment')],
        [Markup.button.callback('⬅️ Назад', 'checkout_step:8')],
      ]));
      return;
    }
    if (stepIndex === 10) {
      const text = cartBlock + '\n\n<b>Шаг 10.</b> Способ оплаты:';
      await this.session.updateState(uid, { checkoutStep: 10 });
      await this.renderAndEditMainMessage(ctx, uid, text, Markup.inlineKeyboard([
        [Markup.button.callback('Наличные', 'pay:Нал'), Markup.button.callback('Безнал', 'pay:Безнал')],
        [Markup.button.callback('По счёту', 'pay:По счету')],
        [Markup.button.callback('⬅️ Назад', 'checkout_step:9')],
      ]));
      return;
    }
    // stepIndex 11 = review
    const lines = [
      '📋 <b>Проверьте данные</b>',
      '',
      `Тип: ${ch.customerType === 'wholesale' ? 'Опт' : 'Розница'}`,
      `Компания/ресторан: ${ch.company ?? '—'}`,
      `Контакт: ${ch.contactPerson ?? ch.name ?? '—'}`,
      `Телефон: ${ch.phone ?? '—'}`,
      `Адрес: ${ch.address ?? '—'}`,
      `Время работы: ${ch.workingHours ?? '—'}`,
      `Время доставки: ${ch.deliveryTime ?? '—'}`,
      `Как заехать: ${ch.commentCourier ?? '—'}`,
      `Комментарий: ${ch.orderComment ?? '—'}`,
      `Оплата: ${ch.paymentMethod ?? '—'}`,
      '',
      'Позиции:',
      ...cart.map((i) => `• ${i.name} — ${i.quantity} ${i.unit === 'kg' ? 'кг' : 'шт'}`),
    ];
    if (this.config?.retailShowPrices && ch.customerType !== 'wholesale') {
      const total = cart.reduce((s, i) => s + i.quantity * (i.retailPriceRub ?? 0), 0);
      lines.push('', `Итого: ${total.toFixed(0)} ₽`);
    }
    await this.session.updateState(uid, { checkoutStep: 11 });
    await this.renderAndEditMainMessage(ctx, uid, lines.join('\n'), Markup.inlineKeyboard([
      [Markup.button.callback('✅ Отправить заявку', 'confirm_submit')],
      [Markup.button.callback('✏️ Изменить данные', 'confirm_edit'), Markup.button.callback('🛑 Отменить', 'confirm_cancel')],
      [Markup.button.callback('⬅️ Назад', 'checkout_step:10')],
    ]));
  }

  private async showDeliveryPaymentInfo(ctx: Context, uid: string): Promise<void> {
    const text = [
      'ℹ️ <b>Доставка и оплата</b>',
      '',
      '🚚 <b>Доставка:</b> по согласованию. Окно доставки и минимальный заказ уточняйте у менеджера.',
      '',
      '💳 <b>Оплата:</b> наличными, безнал, по счёту.',
    ].join('\n');
    await this.renderAndEditMainMessage(ctx, uid, text, Markup.inlineKeyboard([
      [Markup.button.callback('🔙 Назад в каталог', 'back_catalog')],
      [Markup.button.callback('🔙 Главное меню', 'back_main')],
    ]));
  }

  private async replyProductList(ctx: Context, uid: string, categoryId: string, page: number): Promise<void> {
    const products = await this.catalog.getProductsByCategory(categoryId);
    const total = products.length;
    const start = page * PRODUCTS_PER_PAGE;
    const slice = products.slice(start, start + PRODUCTS_PER_PAGE);
    const cart = await this.cartService.getCart(uid);
    const rows = slice.map((p) => [Markup.button.callback(p.name.slice(0, 35), `prod:${p.id}`)]);
    const nav: object[] = [];
    if (page > 0) nav.push(Markup.button.callback('◀ Назад', `page_cat:${categoryId}:${page - 1}`));
    if (start + PRODUCTS_PER_PAGE < total)
      nav.push(Markup.button.callback('Вперёд ▶', `page_cat:${categoryId}:${page + 1}`));
    if (nav.length) rows.push(nav as any);
    rows.push([Markup.button.callback('🧺 Корзина', 'view_cart')]);
    if (cart.length > 0) rows.push([Markup.button.callback('✅ Оформить', 'cart_checkout')]);
    rows.push([Markup.button.callback('🔙 К категориям', 'back_catalog')]);
    await this.renderAndEditMainMessage(
      ctx,
      uid,
      `Категория, стр. ${page + 1}:`,
      Markup.inlineKeyboard(rows),
    );
  }

  private async replyProductCard(
    ctx: Context,
    uid: string,
    product: CatalogProduct,
    cartOverride?: CartLine[],
  ): Promise<void> {
    const state = await this.session.getState(uid);
    const cart = cartOverride ?? await this.cartService.getCart(uid);
    const line = cart.find((i: CartLine) => i.productId === product.id);
    const qty = line?.quantity ?? 0;
    let priceStr = '';
    if (state.isWholesale) {
      priceStr = this.config?.wholesaleMode === 'price_on_request' ? 'Цена по запросу' : '';
    } else if (this.config?.retailShowPrices && product.retailPriceRub != null) {
      priceStr = `${product.retailPriceRub} ₽/${product.unit === 'kg' ? 'кг' : 'шт'}`;
    }
    const unitLabel = product.unit === 'kg' ? 'кг' : 'шт';
    let text = `<b>${product.name}</b>\n${unitLabel === 'кг' ? 'За кг' : 'За штуку'}: ${priceStr || '—'}\nВ корзине: ${qty} ${unitLabel}`;
    if (product.description) text += `\n${product.description}`;
    if (product.availability) text += `\n${product.availability}`;

    const keyboard = Markup.inlineKeyboard([
      [
        Markup.button.callback('➖', `dec:${product.id}`),
        Markup.button.callback('✏️ Кол-во', `qty:${product.id}`),
        Markup.button.callback('➕', `add:${product.id}`),
      ],
      [Markup.button.callback('🗑 Убрать', `del:${product.id}`)],
      [Markup.button.callback('🧺 Корзина', 'view_cart')],
      ...(cart.length > 0 ? [[Markup.button.callback('✅ Оформить', 'cart_checkout')]] : []),
      [Markup.button.callback('🔙 Назад', `page_cat:${product.categoryId}:${state.categoryPage ?? 0}`)],
    ]);
    await this.renderAndEditMainMessage(ctx, uid, text, keyboard);
  }

  private async showConfirmation(ctx: Context, uid: string): Promise<void> {
    await this.showCheckoutStep(ctx, uid, 11);
  }
}
