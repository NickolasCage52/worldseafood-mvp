const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'bot.db');
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    telegramUserId TEXT PRIMARY KEY,
    state TEXT NOT NULL DEFAULT '{}',
    updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    telegramUserId TEXT NOT NULL,
    orderNumber TEXT NOT NULL UNIQUE,
    customerType TEXT NOT NULL,
    name TEXT,
    company TEXT,
    phone TEXT,
    address TEXT,
    deliveryTime TEXT,
    commentCourier TEXT,
    paymentMethod TEXT,
    items TEXT NOT NULL,
    totalRub REAL,
    idempotencyKey TEXT,
    status TEXT NOT NULL DEFAULT 'NEW',
    createdAt TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_orders_telegram ON orders(telegramUserId);
  CREATE INDEX IF NOT EXISTS idx_orders_idempotency ON orders(idempotencyKey);
`);

function getState(telegramUserId) {
  const row = db.prepare('SELECT state FROM sessions WHERE telegramUserId = ?').get(telegramUserId);
  if (!row) return {};
  try {
    return JSON.parse(row.state);
  } catch {
    return {};
  }
}

function setState(telegramUserId, state) {
  const stateStr = JSON.stringify(state);
  db.prepare(
    `INSERT INTO sessions (telegramUserId, state, updatedAt) VALUES (?, ?, datetime('now'))
     ON CONFLICT(telegramUserId) DO UPDATE SET state = excluded.state, updatedAt = datetime('now')`
  ).run(telegramUserId, stateStr);
}

function generateOrderNumber() {
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const prefix = `WS-${today}-`;
  const last = db.prepare(
    "SELECT orderNumber FROM orders WHERE orderNumber LIKE ? ORDER BY orderNumber DESC LIMIT 1"
  ).get(prefix + '%');
  let seq = 1;
  if (last) {
    const num = last.orderNumber.slice(prefix.length);
    seq = parseInt(num, 10) + 1;
  }
  return prefix + String(seq).padStart(4, '0');
}

function findByIdempotencyKey(telegramUserId, idempotencyKey) {
  return db.prepare(
    'SELECT * FROM orders WHERE telegramUserId = ? AND idempotencyKey = ?'
  ).get(telegramUserId, idempotencyKey);
}

function getLastOrderByUser(telegramUserId) {
  return db.prepare(
    'SELECT * FROM orders WHERE telegramUserId = ? ORDER BY createdAt DESC LIMIT 1'
  ).get(telegramUserId);
}

function createOrder(order) {
  const id = require('crypto').randomUUID();
  const orderNumber = generateOrderNumber();
  db.prepare(`
    INSERT INTO orders (id, telegramUserId, orderNumber, customerType, name, company, phone, address, deliveryTime, commentCourier, paymentMethod, items, totalRub, idempotencyKey, status, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'NEW', datetime('now'))
  `).run(
    id,
    order.telegramUserId,
    orderNumber,
    order.customerType,
    order.name || null,
    order.company || null,
    order.phone || null,
    order.address || null,
    order.deliveryTime || null,
    order.commentCourier || null,
    order.paymentMethod || null,
    JSON.stringify(order.items),
    order.totalRub,
    order.idempotencyKey
  );
  const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  row.items = JSON.parse(row.items);
  row.createdAt = new Date(row.createdAt);
  return row;
}

function findByOrderNumber(orderNumber) {
  const row = db.prepare('SELECT * FROM orders WHERE orderNumber = ?').get(orderNumber);
  if (row) {
    row.items = JSON.parse(row.items);
    row.createdAt = new Date(row.createdAt);
  }
  return row;
}

module.exports = {
  getState,
  setState,
  findByIdempotencyKey,
  getLastOrderByUser,
  createOrder,
  findByOrderNumber,
};
