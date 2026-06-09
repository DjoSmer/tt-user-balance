import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '@app/database/entities';

@Entity('user')
export class UserEntity extends BaseEntity {
  @Index({ unique: true })
  @Column({ nullable: true })
  email: string;
}
