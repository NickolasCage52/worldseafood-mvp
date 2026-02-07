import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { OrderRequest } from './order-request.entity';
import { Product } from './product.entity';

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  orderRequestId: string;

  @ManyToOne(() => OrderRequest, (o) => o.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'orderRequestId' })
  orderRequest: OrderRequest;

  @Column()
  productId: string;

  @ManyToOne(() => Product, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'productId' })
  product: Product;

  @Column({ type: 'decimal', precision: 15, scale: 3 })
  quantity: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  priceSnapshot: number | null;

  @Column({ type: 'text', nullable: true })
  comment: string;
}
