import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { OrderRequest } from './order-request.entity';

@Entity('order_comments')
export class OrderComment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  orderRequestId: string;

  @ManyToOne(() => OrderRequest, (o) => o.comments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'orderRequestId' })
  orderRequest: OrderRequest;

  @Column({ nullable: true })
  authorId: string;

  @Column({ default: 'manager' })
  authorType: string;

  @Column({ type: 'text' })
  body: string;

  @CreateDateColumn()
  createdAt: Date;
}
