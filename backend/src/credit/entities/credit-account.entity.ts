import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { CreditProfile } from './credit-profile.entity';

export enum AccountType {
  CREDIT_CARD = 'credit_card',
  LOAN = 'loan',
  MORTGAGE = 'mortgage',
  AUTO_LOAN = 'auto_loan',
  STUDENT_LOAN = 'student_loan',
  PERSONAL_LOAN = 'personal_loan',
}

export enum AccountStatus {
  OPEN = 'open',
  CLOSED = 'closed',
  DELINQUENT = 'delinquent',
  IN_COLLECTION = 'in_collection',
  PAID_OFF = 'paid_off',
}

@Entity('credit_accounts')
export class CreditAccount {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  creditProfileId: string;

  @Column({ length: 100 })
  accountName: string;

  @Column({ length: 100 })
  creditorName: string;

  @Column({ length: 50, nullable: true })
  accountNumber: string;

  @Column({
    type: 'enum',
    enum: AccountType,
  })
  accountType: AccountType;

  @Column({
    type: 'enum',
    enum: AccountStatus,
    default: AccountStatus.OPEN,
  })
  status: AccountStatus;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  balance: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  creditLimit: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  monthlyPayment: number;

  @Column({ type: 'date', nullable: true })
  openDate: Date;

  @Column({ type: 'date', nullable: true })
  closeDate: Date;

  @Column({ type: 'date', nullable: true })
  lastPaymentDate: Date;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  lastPaymentAmount: number;

  @Column({ type: 'int', default: 0 })
  latePayments: number;

  @Column({ type: 'int', default: 0 })
  daysLate: number;

  @Column({ type: 'jsonb', nullable: true })
  paymentHistory: any;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @ManyToOne(() => CreditProfile, (profile) => profile.accounts)
  @JoinColumn({ name: 'creditProfileId' })
  creditProfile: CreditProfile;

  // Virtual properties
  get isOpen(): boolean {
    return this.status === AccountStatus.OPEN;
  }

  get isDelinquent(): boolean {
    return this.status === AccountStatus.DELINQUENT || this.daysLate > 30;
  }

  get utilizationRate(): number {
    if (this.creditLimit === 0) return 0;
    return (this.balance / this.creditLimit) * 100;
  }

  get isHighUtilization(): boolean {
    return this.utilizationRate > 30;
  }
} 