import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

export type TelegramBotOrderItem = {
  productId: string;
  name: string;
  unit: string;
  quantity: number;
  retailPriceRub?: number;
};

@Entity('telegram_bot_orders')
export class TelegramBotOrder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 64 })
  @Index()
  telegramUserId: string;

  @Column({ type: 'varchar', length: 32, unique: true })
  orderNumber: string;

  @Column({ type: 'varchar', length: 16 })
  customerType: string;

  @Column({ type: 'varchar', length: 256, nullable: true })
  name: string | null;

  @Column({ type: 'varchar', length: 256, nullable: true })
  company: string | null;

  @Column({ type: 'varchar', length: 32, nullable: true })
  phone: string | null;

  @Column({ type: 'text', nullable: true })
  address: string | null;

  @Column({ type: 'varchar', length: 256, nullable: true })
  deliveryTime: string | null;

  @Column({ type: 'varchar', length: 256, nullable: true })
  workingHours: string | null;

  @Column({ type: 'text', nullable: true })
  commentCourier: string | null;

  @Column({ type: 'text', nullable: true })
  orderComment: string | null;

  @Column({ type: 'varchar', length: 64, nullable: true })
  paymentMethod: string | null;

  @Column({ type: 'jsonb' })
  items: TelegramBotOrderItem[];

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  totalRub: number | null;

  @Column({ type: 'varchar', length: 64, nullable: true })
  @Index()
  idempotencyKey: string | null;

  @Column({ type: 'varchar', length: 32, default: 'NEW' })
  status: string;

  @CreateDateColumn()
  createdAt: Date;
}
