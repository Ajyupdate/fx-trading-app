import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum TransactionType {
  FUNDING = 'FUNDING',
  CONVERSION = 'CONVERSION',
  TRADE = 'TRADE',
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
}

@Entity('transactions')
@Index(['userId'])
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({
    type: 'enum',
    enum: TransactionType,
  })
  type: TransactionType;

  @Column({ name: 'from_currency', length: 3, nullable: true })
  fromCurrency: string;

  @Column({ name: 'to_currency', length: 3, nullable: true })
  toCurrency: string;

  @Column({
    name: 'from_amount',
    type: 'decimal',
    precision: 18,
    scale: 6,
    nullable: true,
  })
  fromAmount: number;

  @Column({
    name: 'to_amount',
    type: 'decimal',
    precision: 18,
    scale: 6,
    nullable: true,
  })
  toAmount: number;

  @Column({
    type: 'decimal',
    precision: 18,
    scale: 6,
    nullable: true,
  })
  rate: number;

  @Column({
    type: 'enum',
    enum: TransactionStatus,
    default: TransactionStatus.PENDING,
  })
  status: TransactionStatus;

  @Column({ name: 'reference', unique: true })
  reference: string;

  @CreateDateColumn()
  createdAt: Date;
}
