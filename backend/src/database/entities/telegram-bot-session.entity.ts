import {
  Entity,
  PrimaryColumn,
  Column,
  UpdateDateColumn,
} from 'typeorm';

export type BotSessionState = {
  step?:
    | 'main'
    | 'catalog'
    | 'category'
    | 'product'
    | 'cart'
    | 'checkout'
    | 'qty_input'
    | 'search';
  categoryId?: string;
  productId?: string;
  categoryPage?: number;
  productPage?: number;
  searchQuery?: string;
  /** For one-message UI: chat id where the main message lives */
  mainChatId?: number;
  /** For one-message UI: message_id to edit */
  mainMessageId?: number;
  cart?: Array<{ productId: string; name: string; unit: string; quantity: number; retailPriceRub?: number }>;
  checkout?: {
    idempotencyKey?: string;
    customerType?: 'retail' | 'wholesale';
    name?: string;
    company?: string;
    contactPerson?: string;
    phone?: string;
    address?: string;
    workingHours?: string;
    deliveryTime?: string;
    commentCourier?: string;
    orderComment?: string;
    paymentMethod?: string;
  };
  /** Current checkout wizard step 0..10 for edit flow */
  checkoutStep?: number;
  isWholesale?: boolean;
};

@Entity('telegram_bot_sessions')
export class TelegramBotSession {
  @PrimaryColumn({ type: 'varchar', length: 64 })
  telegramUserId: string;

  @Column({ type: 'jsonb', default: {} })
  state: BotSessionState;

  @UpdateDateColumn()
  updatedAt: Date;
}
