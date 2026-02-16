const { Telegraf, Markup } = require('telegraf');
const db = require('./db');
const catalog = require('./catalog');
const { validatePhone, normalizePhone, parseQuantity } = require('./validators');
const { formatManagerOrderMessage } = require('./format-order');

const PRODUCTS_PER_PAGE = 4;
const retailShowPrices = true;
const wholesaleMode = 'price_on_request';

function getUid(ctx) {
  return String(ctx.from?.id ?? ctx.chat?.id ?? 0);
}

function mainMenuKeyboard(webappUrl) {
  return Markup.keyboard(
    [
      [Markup.button.text('🛒 Каталог'), Markup.button.text('🧺 Корзина')],
      [Markup.button.text('✅ Оформить заказ'), Markup.button.text('🏷 Опт')],
      [Markup.button.text('ℹ️ Доставка / Оплата'), Markup.button.text('📞 Контакты')],
      [Markup.button.webApp('🌐 Открыть мини-приложение', webappUrl)],
    ],
    { resize_keyboard: true }
  );
}

function registerBot(bot, config) {
  const webappUrl = config.webappUrl || 'https://t.me';
  const rateLimitSec = config.orderRateLimitSeconds || 10;

  bot.start(async (ctx) => {
    const uid = getUid(ctx);
    db.setState(uid, { step: 'main', isWholesale: false });
    await ctx.reply('Добро пожаловать! Выберите действие:', mainMenuKeyboard(webappUrl));
  });

  bot.hears('🛒 Каталог', async (ctx) => {
    const uid = getUid(ctx);
    db.setState(uid, { step: 'catalog' });
    const categories = catalog.getCategories();
    const rows = categories.map((c) => [Markup.button.callback(c.name, `cat:${c.id}`)]);
    rows.push([Markup.button.callback('🔙 Главное меню', 'back_main')]);
    await ctx.reply('Выберите категорию:', Markup.inlineKeyboard(rows));
  });

  bot.hears('🏷 Опт', async (ctx) => {
    const uid = getUid(ctx);
    db.setState(uid, { isWholesale: true, step: 'main' });
    await ctx.reply('Режим «Опт» включён. Цены по запросу.', mainMenuKeyboard(webappUrl));
  });

  bot.hears('🧺 Корзина', async (ctx) => {
    const uid = getUid(ctx);
    const state = db.getState(uid);
    const cart = state.cart || [];
    db.setState(uid, { ...state, step: 'cart' });
    if (cart.length === 0) {
      await ctx.reply('Корзина пуста.', mainMenuKeyboard(webappUrl));
      return;
    }
    const lines = cart.map((i) =>
      `• ${i.name} — ${i.quantity} ${i.unit === 'kg' ? 'кг' : 'шт'}` +
      (retailShowPrices && !state.isWholesale && i.retailPriceRub != null ? ` × ${i.retailPriceRub} ₽` : '')
    );
    let total = 0;
    if (retailShowPrices && !state.isWholesale) {
      total = cart.reduce((s, i) => s + i.quantity * (i.retailPriceRub || 0), 0);
    }
    let text = '🧺 Корзина:\n\n' + lines.join('\n');
    if (total > 0) text += '\n\nИтого: ' + total.toFixed(0) + ' ₽';
    await ctx.reply(text, Markup.inlineKeyboard([
      [Markup.button.callback('✅ Оформить заказ', 'cart_checkout')],
      [Markup.button.callback('🧹 Очистить корзину', 'cart_clear')],
      [Markup.button.callback('🔙 Назад в каталог', 'back_catalog')],
    ]));
  });

  bot.hears('✅ Оформить заказ', async (ctx) => {
    const uid = getUid(ctx);
    const state = db.getState(uid);
    const cart = state.cart || [];
    if (cart.length === 0) {
      await ctx.reply('Корзина пуста. Добавьте товары из каталога.');
      return;
    }
    const checkout = state.checkout || {};
    const idempotencyKey = checkout.idempotencyKey || `bot:${uid}:${Date.now()}`;
    db.setState(uid, { ...state, step: 'checkout', checkout: { ...checkout, idempotencyKey } });
    await ctx.reply('Тип клиента:', Markup.inlineKeyboard([
      [Markup.button.callback('Розница', 'checkout_type:retail')],
      [Markup.button.callback('Опт', 'checkout_type:wholesale')],
    ]));
  });

  bot.hears('ℹ️ Доставка / Оплата', (ctx) =>
    ctx.reply('Доставка: по согласованию.\nОплата: наличными, безнал, по счёту.', mainMenuKeyboard(webappUrl))
  );
  bot.hears('📞 Контакты', (ctx) =>
    ctx.reply('Связь с менеджером — через заявку или в чат поддержки.', mainMenuKeyboard(webappUrl))
  );

  bot.action(/^back_main$/, async (ctx) => {
    await ctx.answerCbQuery();
    const uid = getUid(ctx);
    db.setState(uid, { step: 'main' });
    await ctx.reply('Главное меню:', mainMenuKeyboard(webappUrl));
  });

  bot.action(/^back_catalog$/, async (ctx) => {
    await ctx.answerCbQuery();
    const uid = getUid(ctx);
    db.setState(uid, { step: 'catalog' });
    const categories = catalog.getCategories();
    const rows = categories.map((c) => [Markup.button.callback(c.name, `cat:${c.id}`)]);
    rows.push([Markup.button.callback('🔙 Главное меню', 'back_main')]);
    await ctx.reply('Выберите категорию:', Markup.inlineKeyboard(rows));
  });

  bot.action(/^cat:(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const categoryId = ctx.match[1];
    const uid = getUid(ctx);
    db.setState(uid, { step: 'category', categoryId, categoryPage: 0 });
    await replyProductList(ctx, uid, categoryId, 0);
  });

  bot.action(/^page_cat:(.+):(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const [, categoryId, pageStr] = ctx.match;
    const page = parseInt(pageStr, 10) || 0;
    const uid = getUid(ctx);
    db.setState(uid, { ...db.getState(uid), categoryPage: page });
    await replyProductList(ctx, uid, categoryId, page);
  });

  bot.action(/^prod:(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const productId = ctx.match[1];
    const uid = getUid(ctx);
    const product = catalog.getProduct(productId);
    if (!product) return ctx.reply('Товар не найден.');
    db.setState(uid, { ...db.getState(uid), step: 'product', productId });
    await replyProductCard(ctx, uid, product);
  });

  bot.action(/^add:(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const productId = ctx.match[1];
    const uid = getUid(ctx);
    const product = catalog.getProduct(productId);
    if (!product) return;
    const state = db.getState(uid);
    const cart = [...(state.cart || [])];
    const idx = cart.findIndex((i) => i.productId === productId);
    const qty = product.unit === 'pcs' ? 1 : 0.1;
    if (idx >= 0) cart[idx].quantity += qty;
    else cart.push({
      productId: product.id,
      name: product.name,
      unit: product.unit,
      quantity: qty,
      retailPriceRub: retailShowPrices && !state.isWholesale ? product.retailPriceRub : undefined,
    });
    db.setState(uid, { ...state, cart });
    await replyProductCard(ctx, uid, product);
  });

  bot.action(/^dec:(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const productId = ctx.match[1];
    const uid = getUid(ctx);
    const product = catalog.getProduct(productId);
    if (!product) return;
    const state = db.getState(uid);
    const cart = [...(state.cart || [])];
    const idx = cart.findIndex((i) => i.productId === productId);
    const step = product.unit === 'pcs' ? 1 : 0.1;
    if (idx >= 0) {
      cart[idx].quantity = Math.max(0, cart[idx].quantity - step);
      if (cart[idx].quantity <= 0) cart.splice(idx, 1);
    }
    db.setState(uid, { ...state, cart });
    await replyProductCard(ctx, uid, product);
  });

  bot.action(/^qty:(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const productId = ctx.match[1];
    const uid = getUid(ctx);
    db.setState(uid, { ...db.getState(uid), step: 'qty_input', productId });
    const product = catalog.getProduct(productId);
    const hint = product?.unit === 'pcs' ? 'Введите целое число (шт)' : 'Введите количество (кг), например 1.5';
    await ctx.reply(hint + '\nИли нажмите «Удалить из корзины».', Markup.inlineKeyboard([
      [Markup.button.callback('🗑 Удалить из корзины', `del:${productId}`)],
      [Markup.button.callback('🔙 Назад', `prod:${productId}`)],
    ]));
  });

  bot.action(/^del:(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const productId = ctx.match[1];
    const uid = getUid(ctx);
    const state = db.getState(uid);
    const cart = (state.cart || []).filter((i) => i.productId !== productId);
    const product = catalog.getProduct(productId);
    db.setState(uid, { ...state, cart, step: 'category', productId: undefined });
    if (product?.categoryId) await replyProductList(ctx, uid, product.categoryId, state.categoryPage || 0);
    else await ctx.reply('Удалено.', mainMenuKeyboard(webappUrl));
  });

  bot.action(/^cart_clear$/, async (ctx) => {
    await ctx.answerCbQuery();
    const uid = getUid(ctx);
    db.setState(uid, { cart: [], step: 'main' });
    await ctx.reply('Корзина очищена.', mainMenuKeyboard(webappUrl));
  });

  bot.action(/^cart_checkout$/, async (ctx) => {
    await ctx.answerCbQuery();
    const uid = getUid(ctx);
    const state = db.getState(uid);
    const checkout = state.checkout || {};
    const idempotencyKey = checkout.idempotencyKey || `bot:${uid}:${Date.now()}`;
    db.setState(uid, { ...state, step: 'checkout', checkout: { ...checkout, idempotencyKey } });
    await ctx.reply('Тип клиента:', Markup.inlineKeyboard([
      [Markup.button.callback('Розница', 'checkout_type:retail')],
      [Markup.button.callback('Опт', 'checkout_type:wholesale')],
    ]));
  });

  bot.action(/^checkout_type:(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const customerType = ctx.match[1];
    const uid = getUid(ctx);
    const state = db.getState(uid);
    db.setState(uid, { ...state, checkout: { ...state.checkout, customerType } });
    await ctx.reply('Введите имя или название компании:');
  });

  bot.on('text', async (ctx) => {
    const uid = getUid(ctx);
    const state = db.getState(uid);
    const text = (ctx.message && ctx.message.text) ? ctx.message.text.trim() : '';

    if (state.step === 'qty_input' && state.productId) {
      const product = catalog.getProduct(state.productId);
      if (!product) {
        db.setState(uid, { ...state, step: 'category' });
        return;
      }
      const result = parseQuantity(text, product.unit);
      if (!result.ok) return ctx.reply(result.error);
      const cart = [...(state.cart || [])];
      const idx = cart.findIndex((i) => i.productId === state.productId);
      if (result.value <= 0) {
        if (idx >= 0) cart.splice(idx, 1);
      } else {
        const entry = {
          productId: product.id,
          name: product.name,
          unit: product.unit,
          quantity: result.value,
          retailPriceRub: retailShowPrices && !state.isWholesale ? product.retailPriceRub : undefined,
        };
        if (idx >= 0) cart[idx] = entry;
        else cart.push(entry);
      }
      db.setState(uid, { ...state, cart, step: 'product' });
      await replyProductCard(ctx, uid, product);
      return;
    }

    if (state.step === 'checkout' && state.checkout) {
      const ch = state.checkout;
      if (ch.customerType === undefined) return;
      if (ch.name === undefined) {
        db.setState(uid, { ...state, checkout: { ...ch, name: text } });
        return ctx.reply('Введите телефон (+7...):');
      }
      if (ch.phone === undefined) {
        if (!validatePhone(text)) return ctx.reply('Неверный формат. Введите телефон, например +7 999 123-45-67');
        db.setState(uid, { ...state, checkout: { ...ch, phone: normalizePhone(text) } });
        return ctx.reply('Введите адрес доставки:');
      }
      if (ch.address === undefined) {
        db.setState(uid, { ...state, checkout: { ...ch, address: text } });
        return ctx.reply('Удобное время доставки:', Markup.inlineKeyboard([
          [Markup.button.callback('Сегодня', 'time:Сегодня'), Markup.button.callback('Завтра', 'time:Завтра')],
          [Markup.button.callback('Утро', 'time:Утро'), Markup.button.callback('День', 'time:День'), Markup.button.callback('Вечер', 'time:Вечер')],
          [Markup.button.callback('Напишу вручную', 'time:manual')],
        ]));
      }
      if (ch.deliveryTime === undefined) {
        db.setState(uid, { ...state, checkout: { ...ch, deliveryTime: text } });
        return ctx.reply('Комментарий для курьера (как заехать, парковка, нюансы):');
      }
      if (ch.commentCourier === undefined) {
        db.setState(uid, { ...state, checkout: { ...ch, commentCourier: text } });
        return ctx.reply('Способ оплаты:', Markup.inlineKeyboard([
          [Markup.button.callback('Наличные', 'pay:Нал'), Markup.button.callback('Безнал', 'pay:Безнал')],
          [Markup.button.callback('По счёту', 'pay:По счету')],
        ]));
      }
    }

    if (!state.step || state.step === 'main') {
      await ctx.reply('Используйте кнопки меню:', mainMenuKeyboard(webappUrl));
    }
  });

  bot.action(/^time:(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const value = ctx.match[1];
    const uid = getUid(ctx);
    const ch = db.getState(uid).checkout || {};
    if (value === 'manual') {
      db.setState(uid, { ...db.getState(uid), checkout: { ...ch } });
      await ctx.reply('Введите удобное время доставки текстом:');
    } else {
      db.setState(uid, { ...db.getState(uid), checkout: { ...ch, deliveryTime: value } });
      await ctx.reply('Комментарий для курьера (как заехать, парковка, нюансы):');
    }
  });

  bot.action(/^pay:(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const paymentMethod = ctx.match[1];
    const uid = getUid(ctx);
    const state = db.getState(uid);
    db.setState(uid, { ...state, checkout: { ...state.checkout, paymentMethod } });
    await showConfirmation(ctx, uid);
  });

  bot.action(/^confirm_submit$/, async (ctx) => {
    await ctx.answerCbQuery();
    const uid = getUid(ctx);
    const state = db.getState(uid);
    const cart = state.cart || [];
    const ch = state.checkout || {};
    if (cart.length === 0 || !ch.phone) return ctx.reply('Заполните все поля заказа.');

    const idempotencyKey = ch.idempotencyKey || `bot:${uid}:${Date.now()}`;
    const existing = db.findByIdempotencyKey(uid, idempotencyKey);
    if (existing) {
      return ctx.reply(`Заявка уже отправлена: ${existing.orderNumber}.`, mainMenuKeyboard(webappUrl));
    }

    const lastOrder = db.getLastOrderByUser(uid);
    if (lastOrder) {
      const sec = (Date.now() - new Date(lastOrder.createdAt).getTime()) / 1000;
      if (sec < rateLimitSec) {
        return ctx.reply(`Подождите ${Math.ceil(rateLimitSec - sec)} сек. перед следующей заявкой.`);
      }
    }

    const totalRub = retailShowPrices && ch.customerType !== 'wholesale'
      ? cart.reduce((s, i) => s + i.quantity * (i.retailPriceRub || 0), 0)
      : null;

    const order = db.createOrder({
      telegramUserId: uid,
      customerType: ch.customerType || 'retail',
      name: ch.name || null,
      company: ch.company || null,
      phone: ch.phone || null,
      address: ch.address || null,
      deliveryTime: ch.deliveryTime || null,
      commentCourier: ch.commentCourier || null,
      paymentMethod: ch.paymentMethod || null,
      items: cart.map((i) => ({
        productId: i.productId,
        name: i.name,
        unit: i.unit,
        quantity: i.quantity,
        retailPriceRub: i.retailPriceRub,
      })),
      totalRub,
      idempotencyKey,
    });

    const wholesaleNoPrices = wholesaleMode === 'no_prices' && order.customerType === 'wholesale';
    const managerText = formatManagerOrderMessage(order, { wholesaleNoPrices });
    if (config.managerChatId) {
      await bot.telegram.sendMessage(config.managerChatId, managerText);
    } else {
      console.log('[DRY-RUN] Manager message:\n' + managerText);
    }

    db.setState(uid, { cart: [], step: 'main', checkout: {} });

    await ctx.reply(`Заявка принята: ${order.orderNumber}. Менеджер свяжется с вами.`, Markup.inlineKeyboard([
      [Markup.button.callback('🛒 Новый заказ', 'back_main')],
      [Markup.button.callback('🧺 Корзина', 'cart_after_submit')],
      [Markup.button.webApp('🌐 Мини-приложение', webappUrl)],
    ]));
  });

  bot.action(/^confirm_edit$/, async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.reply('Тип клиента:', Markup.inlineKeyboard([
      [Markup.button.callback('Розница', 'checkout_type:retail')],
      [Markup.button.callback('Опт', 'checkout_type:wholesale')],
    ]));
  });

  bot.action(/^confirm_cancel$/, async (ctx) => {
    await ctx.answerCbQuery();
    const uid = getUid(ctx);
    db.setState(uid, { step: 'main' });
    await ctx.reply('Оформление отменено.', mainMenuKeyboard(webappUrl));
  });

  bot.action(/^cart_after_submit$/, async (ctx) => {
    await ctx.answerCbQuery();
    const uid = getUid(ctx);
    db.setState(uid, { ...db.getState(uid), step: 'cart' });
    const state = db.getState(uid);
    const cart = state.cart || [];
    if (cart.length === 0) return ctx.reply('Корзина пуста.', mainMenuKeyboard(webappUrl));
    const lines = cart.map((i) => `• ${i.name} — ${i.quantity} ${i.unit === 'kg' ? 'кг' : 'шт'}`);
    await ctx.reply('🧺 Корзина:\n\n' + lines.join('\n'), Markup.inlineKeyboard([
      [Markup.button.callback('✅ Оформить заказ', 'cart_checkout')],
      [Markup.button.callback('🔙 Назад в каталог', 'back_catalog')],
    ]));
  });

  async function replyProductList(ctx, uid, categoryId, page) {
    const products = catalog.getProductsByCategory(categoryId);
    const start = page * PRODUCTS_PER_PAGE;
    const slice = products.slice(start, start + PRODUCTS_PER_PAGE);
    const state = db.getState(uid);
    const rows = slice.map((p) => [Markup.button.callback(p.name.slice(0, 35), `prod:${p.id}`)]);
    if (page > 0) rows.push([Markup.button.callback('◀ Назад', `page_cat:${categoryId}:${page - 1}`)]);
    if (start + PRODUCTS_PER_PAGE < products.length) {
      rows.push([Markup.button.callback('Вперёд ▶', `page_cat:${categoryId}:${page + 1}`)]);
    }
    rows.push([Markup.button.callback('🔙 К категориям', 'back_catalog')]);
    await ctx.reply(`Категория, стр. ${page + 1}:`, Markup.inlineKeyboard(rows));
  }

  async function replyProductCard(ctx, uid, product) {
    const state = db.getState(uid);
    const cart = state.cart || [];
    const line = cart.find((i) => i.productId === product.id);
    const qty = line ? line.quantity : 0;
    let priceStr = '';
    if (state.isWholesale) priceStr = wholesaleMode === 'price_on_request' ? 'Цена по запросу' : '';
    else if (retailShowPrices && product.retailPriceRub != null) {
      priceStr = `${product.retailPriceRub} ₽/${product.unit === 'kg' ? 'кг' : 'шт'}`;
    }
    const unitLabel = product.unit === 'kg' ? 'кг' : 'шт';
    let text = `${product.name}\n${unitLabel === 'кг' ? 'За кг' : 'За штуку'}: ${priceStr || '—'}\nВ корзине: ${qty} ${product.unit === 'kg' ? 'кг' : 'шт'}`;
    if (product.availability) text += '\n' + product.availability;
    await ctx.reply(text, Markup.inlineKeyboard([
      [Markup.button.callback('➕ Добавить', `add:${product.id}`), Markup.button.callback('➖ Уменьшить', `dec:${product.id}`)],
      [Markup.button.callback('✏️ Количество', `qty:${product.id}`)],
      [Markup.button.callback('🔙 Назад', `page_cat:${product.categoryId}:${state.categoryPage || 0}`)],
    ]));
  }

  async function showConfirmation(ctx, uid) {
    const state = db.getState(uid);
    const cart = state.cart || [];
    const ch = state.checkout || {};
    const lines = [
      'Проверьте данные:',
      `Тип: ${ch.customerType === 'wholesale' ? 'Опт' : 'Розница'}`,
      `Имя/Компания: ${ch.name || '—'}`,
      `Телефон: ${ch.phone || '—'}`,
      `Адрес: ${ch.address || '—'}`,
      `Время: ${ch.deliveryTime || '—'}`,
      `Комментарий: ${ch.commentCourier || '—'}`,
      `Оплата: ${ch.paymentMethod || '—'}`,
      '',
      'Позиции:',
      ...cart.map((i) => `• ${i.name} — ${i.quantity} ${i.unit === 'kg' ? 'кг' : 'шт'}`),
    ];
    if (retailShowPrices && ch.customerType !== 'wholesale') {
      const total = cart.reduce((s, i) => s + i.quantity * (i.retailPriceRub || 0), 0);
      lines.push('', `Итого: ${total.toFixed(0)} ₽`);
    }
    await ctx.reply(lines.join('\n'), Markup.inlineKeyboard([
      [Markup.button.callback('✅ Отправить заявку', 'confirm_submit')],
      [Markup.button.callback('✏️ Изменить данные', 'confirm_edit'), Markup.button.callback('🛑 Отмена', 'confirm_cancel')],
    ]));
  }
}

module.exports = { registerBot, mainMenuKeyboard };
