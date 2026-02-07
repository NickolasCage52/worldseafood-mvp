# Архитектура системы заказов World SeaFood

## Обзор

Единая система заказов для оптовых поставок морепродуктов: клиенты (рестораны/магазины) формируют заявки в Telegram Mini App → менеджеры получают уведомления и обрабатывают в своей Mini App → заявки отправляются в МойСклад (Потребность). Остатки и цены синхронизируются с МойСклад и отдаются на сайт.

## Доменная модель

### Сущности

| Сущность | Описание |
|----------|----------|
| **User** | Сотрудник (менеджер). `telegramId`, `role` (manager/admin), привязка к аккаунту Telegram. |
| **Customer** | Клиент (ресторан/магазин). `telegramId`, название, контакты, адрес. Один Telegram = один клиент. |
| **Product** | Товар (маппинг с МойСклад). `moyskladId`, name, category, unit, imageUrl, type (live/frozen/chilled). |
| **StockLevel** | Остаток по складу. `productId`, `storeId` (МойСклад), quantity, updatedAt. |
| **Price** | Цена. `productId`, value, currency, type (default/special). |
| **CartDraft** | Черновик корзины клиента. `customerId`, items (productId, quantity, comment), updatedAt. |
| **OrderRequest** | Заявка на заказ. customerId, status, deliveryInfo, comment, moyskladDemandId, createdAt. |
| **OrderItem** | Позиция заявки. orderRequestId, productId, quantity, priceSnapshot, comment. |
| **OrderStatus** | История статусов. orderRequestId, status, reason, userId (кто сменил), createdAt. |
| **Comment** | Комментарий к заявке (менеджер/система). orderRequestId, authorId, body, createdAt. |
| **DeliveryInfo** | Логистика. Время работы, время доставки, как заехать, нюансы (JSON или отдельные поля). |
| **AuditLog** | Аудит действий. entityType, entityId, action, userId, payload, createdAt. |

### Статусы заявки (OrderRequest.status)

```
NEW → IN_PROGRESS → CONFIRMED → SENT_TO_WAREHOUSE → DONE
                    ↘ CANCELED (с причиной)
```

- **NEW** — только что создана клиентом.
- **IN_PROGRESS** — менеджер взял в работу.
- **CONFIRMED** — менеджер подтвердил, готово к отправке в МойСклад.
- **SENT_TO_WAREHOUSE** — заявка отправлена в МойСклад (создана Потребность).
- **DONE** — отгрузка выполнена / закрыта.
- **CANCELED** — отменена (причина в OrderStatus.reason).

### RBAC

- **Клиент (Customer)**: видит только свои заявки, свой черновик корзины, каталог и остатки.
- **Менеджер (User, role=manager)**: видит все заявки, может менять статусы, редактировать позиции, отправлять в МойСклад, писать комментарии.
- **Админ (User, role=admin)**: то же + управление пользователями и настройками (при необходимости).

## Модули бэкенда (NestJS)

- **auth** — проверка Telegram WebApp initData, JWT для сессий, RBAC guards.
- **users** — CRUD менеджеров, whitelist telegramId.
- **customers** — регистрация/профиль клиента по Telegram.
- **products** — каталог из БД (синк с МойСклад), остатки, цены.
- **orders** — CartDraft, OrderRequest, OrderItem, статусы, комментарии, DeliveryInfo.
- **moysklad** — клиент API, webhooks, sync jobs (BullMQ), отправка Потребности.
- **notifications** — Telegram bot: отправка в чат менеджеров, inline-кнопки.
- **sync** — очереди: полный/инкрементальный синк товаров и остатков.
- **public** — публичный API для сайта: GET /public/products?withStock=true, кэш.
- **audit** — запись AuditLog при критичных действиях.

## Интеграция с МойСклад

- **Входящие данные**: товары (product), остатки по складам (stock), цены, единицы измерения, изображения, категории.
- **Исходящие**: при статусе CONFIRMED (или по кнопке) создаётся сущность **Потребность (demand)** в МойСклад. Возвращаются id и ссылка — сохраняются в OrderRequest.
- **Синхронизация**: webhooks МойСклад → наш endpoint (основной канал) + периодические jobs (страховка).

## Поток данных

1. Клиент в Mini App: каталог → корзина → форма (комментарий, логистика) → POST /orders.
2. API создаёт OrderRequest (NEW), сохраняет OrderItem, DeliveryInfo, пишет AuditLog.
3. Notifications отправляет в Telegram-чат карточку заявки + кнопки (принять, в работу, уточнить, отменить).
4. Менеджер в Mini App: список заявок → деталка → правки → смена статуса → «Отправить в МойСклад».
5. Moysklad module создаёт Потребность, обновляет OrderRequest (moyskladDemandId, SENT_TO_WAREHOUSE).
6. Опционально: уведомление в складской чат.
7. Остатки на сайт: GET /public/products?withStock=true (кэш Redis, TTL 1–5 мин, обновление по webhooks/job).

## Идемпотентность

- Отправка в МойСклад: по idempotency key (orderRequestId + version) — не создаём вторую Потребность для той же заявки.
- Webhooks МойСклад: обрабатываем по event id или комбинации entity+updated, избегаем дублей.
