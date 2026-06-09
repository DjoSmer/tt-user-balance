import { Column, Entity } from 'typeorm';
import { BaseEntity } from '@app/database/entities';
import { OrderStatus } from '../interfaces/order.status.enum';

@Entity('order')
export class OrderEntity extends BaseEntity {
  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'uuid' })
  billingId: string;

  @Column({ type: 'int', default: 0 })
  price: number;

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
  status: OrderStatus;
}
