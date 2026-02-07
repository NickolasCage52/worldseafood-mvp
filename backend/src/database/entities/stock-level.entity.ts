import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { Product } from './product.entity';

@Entity('stock_levels')
@Unique(['productId', 'storeId'])
export class StockLevel {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  productId: string;

  @ManyToOne(() => Product, (p) => p.stockLevels, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'productId' })
  product: Product;

  @Column()
  storeId: string;

  @Column()
  storeName: string;

  @Column({ type: 'decimal', precision: 15, scale: 3, default: 0 })
  quantity: number;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ type: 'timestamptz' })
  updatedAt: Date;
}
