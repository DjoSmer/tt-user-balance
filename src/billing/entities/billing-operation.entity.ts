import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '@app/database/entities';
import { UserBalanceEntity } from '../entities/user-balance.entity';
import { BillingOperationAction } from '../interfaces/billing-operation-action.enum';

@Entity('billing_operation')
export class BillingOperationEntity extends BaseEntity {
  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => UserBalanceEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId', referencedColumnName: 'userId' })
  userBalance: UserBalanceEntity;

  @Column({ type: 'enum', enum: BillingOperationAction })
  action: BillingOperationAction;

  @Column({ type: 'int', default: 0 })
  amount: number;

  @Column({ type: 'int', default: 0 })
  balanceVersion: number;
}
