import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Product } from './product.entity';

@Entity('prices')
export class Price {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  productId: string;

  @ManyToOne(() => Product, (p) => p.prices, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'productId' })
  product: Product;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  value: number;

  @Column({ default: 'RUB' })
  currency: string;

  @Column({ default: 'default' })
  type: string;

  @Column({ type: 'timestamptz', nullable: true })
  updatedAt: Date | null;
}
