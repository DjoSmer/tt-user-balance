import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('user_balance')
export class UserBalanceEntity {
  @PrimaryColumn({ type: 'uuid' })
  userId: string;

  @Column({ type: 'int', default: 0 })
  balance: number;

  @Column({ type: 'int', default: 0 })
  version: number;
}
