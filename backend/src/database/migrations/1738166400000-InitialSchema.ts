import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1738166400000 implements MigrationInterface {
  name = 'InitialSchema1738166400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
    await queryRunner.query(`
      CREATE TYPE "users_role_enum" AS ENUM('manager', 'admin');
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "telegramId" character varying NOT NULL,
        "firstName" character varying,
        "lastName" character varying,
        "username" character varying,
        "role" "users_role_enum" NOT NULL DEFAULT 'manager',
        "isActive" boolean NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_users_telegramId" UNIQUE ("telegramId"),
        CONSTRAINT "PK_users" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "customers" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "telegramId" character varying NOT NULL,
        "firstName" character varying,
        "lastName" character varying,
        "username" character varying,
        "contactName" character varying,
        "contactPhone" character varying,
        "organizationName" character varying,
        "address" text,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_customers_telegramId" UNIQUE ("telegramId"),
        CONSTRAINT "PK_customers" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE TYPE "products_type_enum" AS ENUM('live', 'frozen', 'chilled');
      CREATE TABLE "products" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "moyskladId" character varying NOT NULL,
        "name" character varying NOT NULL,
        "code" character varying,
        "category" character varying,
        "categoryMoyskladId" character varying,
        "unit" character varying NOT NULL DEFAULT 'шт',
        "unitMoyskladId" character varying,
        "imageUrl" text,
        "type" "products_type_enum",
        "archived" boolean NOT NULL DEFAULT false,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "lastSyncedAt" TIMESTAMPTZ,
        CONSTRAINT "UQ_products_moyskladId" UNIQUE ("moyskladId"),
        CONSTRAINT "PK_products" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "stock_levels" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "productId" uuid NOT NULL,
        "storeId" character varying NOT NULL,
        "storeName" character varying NOT NULL,
        "quantity" decimal(15,3) NOT NULL DEFAULT 0,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL,
        CONSTRAINT "UQ_stock_levels_product_store" UNIQUE ("productId", "storeId"),
        CONSTRAINT "PK_stock_levels" PRIMARY KEY ("id"),
        CONSTRAINT "FK_stock_levels_product" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "prices" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "productId" uuid NOT NULL,
        "value" decimal(15,2) NOT NULL,
        "currency" character varying NOT NULL DEFAULT 'RUB',
        "type" character varying NOT NULL DEFAULT 'default',
        "updatedAt" TIMESTAMPTZ,
        CONSTRAINT "PK_prices" PRIMARY KEY ("id"),
        CONSTRAINT "FK_prices_product" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "cart_drafts" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "customerId" uuid NOT NULL,
        "items" jsonb NOT NULL DEFAULT '{}',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_cart_drafts" PRIMARY KEY ("id"),
        CONSTRAINT "FK_cart_drafts_customer" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`CREATE SEQUENCE IF NOT EXISTS order_requests_number_seq`);
    await queryRunner.query(`
      CREATE TYPE "order_requests_status_enum" AS ENUM(
        'NEW', 'IN_PROGRESS', 'CONFIRMED', 'SENT_TO_WAREHOUSE', 'DONE', 'CANCELED'
      );
      CREATE TABLE "order_requests" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "customerId" uuid NOT NULL,
        "number" integer NOT NULL DEFAULT nextval('order_requests_number_seq'),
        "status" "order_requests_status_enum" NOT NULL DEFAULT 'NEW',
        "deliveryInfo" jsonb,
        "comment" text,
        "moyskladDemandId" character varying,
        "moyskladDemandHref" character varying,
        "idempotencyKey" character varying,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_order_requests" PRIMARY KEY ("id"),
        CONSTRAINT "FK_order_requests_customer" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "order_items" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "orderRequestId" uuid NOT NULL,
        "productId" uuid NOT NULL,
        "quantity" decimal(15,3) NOT NULL,
        "priceSnapshot" decimal(15,2),
        "comment" text,
        CONSTRAINT "PK_order_items" PRIMARY KEY ("id"),
        CONSTRAINT "FK_order_items_order" FOREIGN KEY ("orderRequestId") REFERENCES "order_requests"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_order_items_product" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "order_status_history" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "orderRequestId" uuid NOT NULL,
        "status" "order_requests_status_enum" NOT NULL,
        "reason" text,
        "userId" character varying,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_order_status_history" PRIMARY KEY ("id"),
        CONSTRAINT "FK_order_status_history_order" FOREIGN KEY ("orderRequestId") REFERENCES "order_requests"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "order_comments" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "orderRequestId" uuid NOT NULL,
        "authorId" character varying,
        "authorType" character varying NOT NULL DEFAULT 'manager',
        "body" text NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_order_comments" PRIMARY KEY ("id"),
        CONSTRAINT "FK_order_comments_order" FOREIGN KEY ("orderRequestId") REFERENCES "order_requests"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "audit_logs" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "entityType" character varying NOT NULL,
        "entityId" character varying NOT NULL,
        "action" character varying NOT NULL,
        "userId" character varying,
        "payload" jsonb,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_audit_logs" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
    await queryRunner.query(`
      CREATE INDEX "IDX_order_requests_customer" ON "order_requests" ("customerId");
      CREATE INDEX "IDX_order_requests_status" ON "order_requests" ("status");
      CREATE INDEX "IDX_order_requests_created" ON "order_requests" ("createdAt");
      CREATE INDEX "IDX_products_category" ON "products" ("category");
      CREATE INDEX "IDX_products_type" ON "products" ("type");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_products_type"`);
    await queryRunner.query(`DROP INDEX "IDX_products_category"`);
    await queryRunner.query(`DROP INDEX "IDX_order_requests_created"`);
    await queryRunner.query(`DROP INDEX "IDX_order_requests_status"`);
    await queryRunner.query(`DROP INDEX "IDX_order_requests_customer"`);
    await queryRunner.query(`ALTER TABLE "order_requests" ALTER COLUMN "number" DROP DEFAULT`);
    await queryRunner.query(`DROP SEQUENCE IF EXISTS order_requests_number_seq`);
    await queryRunner.query(`DROP TABLE "audit_logs"`);
    await queryRunner.query(`DROP TABLE "order_comments"`);
    await queryRunner.query(`DROP TABLE "order_status_history"`);
    await queryRunner.query(`DROP TABLE "order_items"`);
    await queryRunner.query(`DROP TABLE "order_requests"`);
    await queryRunner.query(`DROP TYPE "order_requests_status_enum"`);
    await queryRunner.query(`DROP TABLE "cart_drafts"`);
    await queryRunner.query(`DROP TABLE "prices"`);
    await queryRunner.query(`DROP TABLE "stock_levels"`);
    await queryRunner.query(`DROP TABLE "products"`);
    await queryRunner.query(`DROP TYPE "products_type_enum"`);
    await queryRunner.query(`DROP TABLE "customers"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TYPE "users_role_enum"`);
  }
}
