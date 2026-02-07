import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { OrderRequest } from './order-request.entity';
import { OrderRequestStatus } from './order-request.entity';

@Entity('order_status_history')
export class OrderStatusHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  orderRequestId: string;

  @ManyToOne(() => OrderRequest, (o) => o.statusHistory, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'orderRequestId' })
  orderRequest: OrderRequest;

  @Column({ type: 'enum', enum: OrderRequestStatus })
  status: OrderRequestStatus;

  @Column({ type: 'text', nullable: true })
  reason: string;

  @Column({ nullable: true })
  userId: string;

  @CreateDateColumn()
  createdAt: Date;
}
