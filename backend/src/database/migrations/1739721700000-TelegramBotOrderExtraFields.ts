import { MigrationInterface, QueryRunner } from 'typeorm';

export class TelegramBotOrderExtraFields1739721700000 implements MigrationInterface {
  name = 'TelegramBotOrderExtraFields1739721700000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "telegram_bot_orders" ADD "workingHours" character varying(256)`,
    );
    await queryRunner.query(
      `ALTER TABLE "telegram_bot_orders" ADD "orderComment" text`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "telegram_bot_orders" DROP COLUMN "orderComment"`,
    );
    await queryRunner.query(
      `ALTER TABLE "telegram_bot_orders" DROP COLUMN "workingHours"`,
    );
  }
}
