# World SeaFood — система заказов для оптовых поставок морепродуктов

**World SeaFood** — MVP магазина морепродуктов: Telegram Mini App для клиентов и менеджеров, NestJS backend, интеграция с МойСклад.

> **Note:** Для полной работы нужны Telegram Bot, PostgreSQL, Redis и (опционально) учётные данные МойСклад. Без них — используйте mock/заглушки для локальной разработки.

## Стек

- **Backend:** NestJS, TypeORM, PostgreSQL, Redis, BullMQ
- **Клиентская Mini App:** React, Vite, Telegram WebApp SDK (`@telegram-apps/sdk-react`)
- **Менеджерская Mini App:** React, Vite, тот же SDK
- **Инфра:** Docker Compose (Postgres, Redis, backend)

## Быстрый старт (локально)

### 1. Окружение

```bash
cp .env.example .env
# Заполните .env: JWT_SECRET, TELEGRAM_BOT_TOKEN, TELEGRAM_MANAGER_CHAT_ID, при необходимости MOYSKLAD_* и PUBLIC_API_KEY
```

### 2. База и очереди

```bash
docker compose up -d postgres redis
```

### 3. Бэкенд

```bash
cd backend
npm install
npm run migration:run
npm run start:dev
```

API: `http://localhost:3000`

### 4. Миграции

Миграции лежат в `backend/src/database/migrations/`. Запуск:

```bash
cd backend && npm run migration:run
```

Откат последней:

```bash
cd backend && npm run migration:revert
```

### 5. Клиентская Mini App (для разработки)

```bash
cd apps/client-app
npm install
npm run dev
```

Откроется `http://localhost:5173`. В Telegram Mini App подставляйте этот URL в настройках бота (см. ниже).

**Демо-маршруты:** `/`, `/cart`, `/orders`, `/product/:id`

### 6. Менеджерская Mini App

```bash
cd apps/manager-app
npm install
npm run dev
```

Порт `5174`. Аналогично укажите URL в боте для менеджерского приложения.

**Демо-маршруты:** `/`, `/orders/:id`

### 7. Frontend (standalone, с mock-данными)

```bash
cd frontend
npm install
npm run dev
```

Откроется `http://localhost:5173`. Работает без backend с локальными mock-данными.

---

## Настройка Telegram Bot

1. Создайте бота через [@BotFather](https://t.me/BotFather), получите **TELEGRAM_BOT_TOKEN**.
2. В **BotFather** для бота:
   - **Menu Button** или **Configure Bot** → укажите URL клиентской Mini App (например `https://your-domain.com/client` или для теста `https://your-ngrok-url.ngrok.io`).
   - Можно создать две кнопки/команды: одна — клиентское приложение, вторая — менеджерское (разные URL).
3. **Менеджеры:** добавьте пользователей с Telegram ID в таблицу `users` (роль `manager`). Либо реализуйте seed/скрипт, который по списку `telegram_id` создаёт записи в `users`.
4. **Чат для уведомлений:** создайте группу, добавьте бота, пришлите любое сообщение. Перешлите сообщение боту [@userinfobot](https://t.me/userinfobot) или используйте getUpdates — получите **TELEGRAM_MANAGER_CHAT_ID** (для группы вида `-100xxxxxxxxxx`). Укажите в `.env` как **TELEGRAM_MANAGER_CHAT_ID**.
5. (Опционально) Отдельный чат для склада — **TELEGRAM_WAREHOUSE_CHAT_ID**.

После сохранения заявки бэкенд отправит в чат менеджеров карточку заявки и inline-кнопки (В работу / Подтвердить / Уточнить / Отменить). Обработку callback от кнопок можно добавить через Telegraf (webhook или long polling) и вызов API смены статуса.

---

## Настройка МойСклад

1. **Учётные данные:** логин и пароль приложения (или сотрудника) в МойСклад → **MOYSKLAD_LOGIN**, **MOYSKLAD_PASSWORD**.
2. **Лимиты:** при необходимости задайте **MOYSKLAD_RATE_LIMIT** (запросов в секунду). По умолчанию 5.
3. **Контрагент и склад:** при создании Потребности (demand) можно указать контрагента и склад:
   - **MOYSKLAD_AGENT_ID** — UUID контрагента (клиента) в МойСклад (если один общий или по умолчанию).
   - **MOYSKLAD_STORE_ID** — UUID склада.
4. **Вебхуки (рекомендуется):**
   - В МойСклад: Настройки → Интеграция → Webhooks.
   - URL: `https://your-api-domain.com/api/webhooks/moysklad`
   - События: изменения товаров, остатков (и при необходимости отгрузок/документов). При получении вебхука бэкенд инвалидирует кэш публичного API и ставит задачу синка (BullMQ).
5. **Синк без вебхуков:** запускайте периодически задачу `sync-products` (и при необходимости `sync-stock`) через очередь BullMQ (например cron + `SyncService.triggerProductsSync()`).

---

## Публичный API остатков для сайта

- **Endpoint:** `GET /public/products`
- **Параметры:** опционально заголовок **X-Api-Key** (если в `.env` задан **PUBLIC_API_KEY**).
- **Ответ:** JSON-массив товаров с полями: id, name, code, category, unit, imageUrl, type, price, stock.
- Кэш в памяти: TTL 5 минут. Инвалидация при вебхуке МойСклад и при успешном завершении sync-job.

---

## Переменные окружения (.env)

| Переменная | Описание |
|------------|----------|
| DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_DATABASE | PostgreSQL |
| REDIS_HOST, REDIS_PORT, REDIS_PASSWORD | Redis (BullMQ) |
| JWT_SECRET, JWT_EXPIRES_IN | Сессии Mini App |
| TELEGRAM_BOT_TOKEN | Токен бота (авторизация Mini App + уведомления) |
| TELEGRAM_MANAGER_CHAT_ID | Чат для уведомлений о новых заявках |
| TELEGRAM_WAREHOUSE_CHAT_ID | (Опционально) Чат склада |
| MOYSKLAD_LOGIN, MOYSKLAD_PASSWORD | МойСклад API |
| MOYSKLAD_RATE_LIMIT | Лимит запросов/сек (по умолчанию 5) |
| MOYSKLAD_AGENT_ID, MOYSKLAD_STORE_ID | Контрагент и склад по умолчанию для Потребности |
| PUBLIC_API_KEY | (Опционально) Ключ для GET /public/products |
| PORT | Порт backend (по умолчанию 3000) |

Секреты не хранить в репозитории; всё через env.

---

## Структура репозитория

```
├── backend/                 # NestJS API
│   ├── src/
│   │   ├── database/        # entities, migrations
│   │   ├── modules/         # auth, users, customers, products, orders, moysklad, notifications, sync, public, audit, webhooks
│   │   └── main.ts
│   └── Dockerfile
├── apps/
│   ├── client-app/          # Mini App для клиентов (каталог, корзина, заявка, история, повтор заказа)
│   └── manager-app/         # Mini App для менеджеров (заявки, статусы, правки, отправка в МойСклад, комментарии)
├── docs/
│   └── ARCHITECTURE.md       # Доменная модель, статусы, RBAC, модули
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Критерии готовности (acceptance)

- Клиент собирает заказ в каталоге, добавляет комментарий/логистику и отправляет заявку.
- Менеджер получает сообщение в Telegram и видит заявку в менеджерской Mini App.
- Менеджер меняет статус, редактирует позиции (PATCH items) и отправляет заявку в МойСклад (создаётся Потребность).
- Остатки и цены подтягиваются из МойСклад (sync job + вебхуки) и отдаются в /public/products с кэшем.
- Ведётся аудит-лог и соблюдается идемпотентность при повторной отправке в МойСклад.

---

## Минимальные тесты

В backend:

```bash
cd backend && npm run test
```

Покрыты: авторизация по initData (мок), создание заявки (e2e/unit по необходимости), идемпотентность отправки в МойСклад (мок API).
