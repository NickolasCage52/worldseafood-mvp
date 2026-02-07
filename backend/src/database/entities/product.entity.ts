import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { StockLevel } from './stock-level.entity';
import { Price } from './price.entity';

export enum ProductType {
  LIVE = 'live',
  FROZEN = 'frozen',
  CHILLED = 'chilled',
}

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  moyskladId: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  code: string;

  @Column({ nullable: true })
  category: string;

  @Column({ nullable: true })
  categoryMoyskladId: string;

  @Column({ default: 'шт' })
  unit: string;

  @Column({ nullable: true })
  unitMoyskladId: string;

  @Column({ type: 'text', nullable: true })
  imageUrl: string;

  @Column({ type: 'enum', enum: ProductType, nullable: true })
  type: ProductType | null;

  @Column({ default: false })
  archived: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  lastSyncedAt: Date | null;

  @OneToMany(() => StockLevel, (s) => s.product)
  stockLevels: StockLevel[];

  @OneToMany(() => Price, (p) => p.product)
  prices: Price[];
}
