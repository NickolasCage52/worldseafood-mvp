require('dotenv').config();

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.error('Не задан TELEGRAM_BOT_TOKEN. Создайте файл .env в папке bot/ с содержимым:');
  console.error('TELEGRAM_BOT_TOKEN=ваш_токен_от_BotFather');
  console.error('MANAGER_CHAT_ID=-4967562706');
  console.error('WEBAPP_URL=https://ваш-url-мини-приложения');
  process.exit(1);
}

const config = {
  telegramBotToken: token,
  managerChatId: process.env.MANAGER_CHAT_ID || process.env.TELEGRAM_MANAGER_CHAT_ID || null,
  webappUrl: process.env.WEBAPP_URL || 'https://t.me',
  orderRateLimitSeconds: parseInt(process.env.ORDER_RATE_LIMIT_SECONDS || '10', 10) || 10,
};

if (!config.managerChatId) {
  console.warn('MANAGER_CHAT_ID не задан — заявки будут только в логе (dry-run).');
}

const { Telegraf } = require('telegraf');
const { registerBot } = require('./bot');

const bot = new Telegraf(config.telegramBotToken);
registerBot(bot, config);

bot.launch().then(() => {
  console.log('Бот запущен. Напишите ему в Telegram.');
});

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
