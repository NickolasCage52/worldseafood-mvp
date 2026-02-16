import { MigrationInterface, QueryRunner } from 'typeorm';

export class TelegramBotTables1739721600000 implements MigrationInterface {
  name = 'TelegramBotTables1739721600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "telegram_bot_sessions" (
        "telegramUserId" character varying(64) NOT NULL,
        "state" jsonb NOT NULL DEFAULT '{}',
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_telegram_bot_sessions" PRIMARY KEY ("telegramUserId")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "telegram_bot_orders" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "telegramUserId" character varying(64) NOT NULL,
        "orderNumber" character varying(32) NOT NULL,
        "customerType" character varying(16) NOT NULL,
        "name" character varying(256),
        "company" character varying(256),
        "phone" character varying(32),
        "address" text,
        "deliveryTime" character varying(256),
        "commentCourier" text,
        "paymentMethod" character varying(64),
        "items" jsonb NOT NULL,
        "totalRub" decimal(15,2),
        "idempotencyKey" character varying(64),
        "status" character varying(32) NOT NULL DEFAULT 'NEW',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_telegram_bot_orders" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_telegram_bot_orders_orderNumber" UNIQUE ("orderNumber")
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_telegram_bot_orders_telegramUserId" ON "telegram_bot_orders" ("telegramUserId")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_telegram_bot_orders_idempotencyKey" ON "telegram_bot_orders" ("idempotencyKey")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_telegram_bot_orders_createdAt" ON "telegram_bot_orders" ("createdAt")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_telegram_bot_orders_createdAt"`);
    await queryRunner.query(`DROP INDEX "IDX_telegram_bot_orders_idempotencyKey"`);
    await queryRunner.query(`DROP INDEX "IDX_telegram_bot_orders_telegramUserId"`);
    await queryRunner.query(`DROP TABLE "telegram_bot_orders"`);
    await queryRunner.query(`DROP TABLE "telegram_bot_sessions"`);
  }
}
