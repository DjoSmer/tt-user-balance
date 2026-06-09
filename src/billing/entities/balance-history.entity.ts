import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '@app/database/entities';
import { UserBalanceEntity } from '../entities/user-balance.entity';
import { BalanceAction } from '../interfaces/balance-action.enum';

@Entity('balance_history')
export class BalanceHistoryEntity extends BaseEntity {
  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => UserBalanceEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId', referencedColumnName: 'userId' })
  userBalance: UserBalanceEntity;

  @Column({ type: 'enum', enum: BalanceAction })
  action: BalanceAction;

  @Column({ type: 'int', default: 0 })
  amount: number;

  @Column({ type: 'int', default: 0 })
  version: number;
}
