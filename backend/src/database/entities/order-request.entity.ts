import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Customer } from './customer.entity';
import { OrderItem } from './order-item.entity';
import { OrderStatusHistory } from './order-status-history.entity';
import { OrderComment } from './order-comment.entity';

export enum OrderRequestStatus {
  NEW = 'NEW',
  IN_PROGRESS = 'IN_PROGRESS',
  CONFIRMED = 'CONFIRMED',
  SENT_TO_WAREHOUSE = 'SENT_TO_WAREHOUSE',
  DONE = 'DONE',
  CANCELED = 'CANCELED',
}

@Entity('order_requests')
export class OrderRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  customerId: string;

  @ManyToOne(() => Customer, (c) => c.orderRequests, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'customerId' })
  customer: Customer;

  @Column({ type: 'int', default: 0 })
  number: number;

  @Column({ type: 'enum', enum: OrderRequestStatus, default: OrderRequestStatus.NEW })
  status: OrderRequestStatus;

  @Column({ type: 'jsonb', nullable: true })
  deliveryInfo: {
    workingHours?: string;
    deliveryTime?: string;
    howToArrive?: string;
    notes?: string;
  } | null;

  @Column({ type: 'text', nullable: true })
  comment: string;

  @Column({ nullable: true })
  moyskladDemandId: string;

  @Column({ nullable: true })
  moyskladDemandHref: string;

  @Column({ nullable: true })
  idempotencyKey: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => OrderItem, (i) => i.orderRequest, { cascade: true })
  items: OrderItem[];

  @OneToMany(() => OrderStatusHistory, (s) => s.orderRequest)
  statusHistory: OrderStatusHistory[];

  @OneToMany(() => OrderComment, (c) => c.orderRequest)
  comments: OrderComment[];
}
