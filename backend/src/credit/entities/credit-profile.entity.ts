import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { CreditAccount } from './credit-account.entity';

@Entity('credit_profiles')
export class CreditProfile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'int' })
  creditScore: number;

  @Column({ type: 'date' })
  reportDate: Date;

  @Column({ type: 'int', default: 0 })
  totalAccounts: number;

  @Column({ type: 'int', default: 0 })
  openAccounts: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalBalance: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalCreditLimit: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  creditUtilization: number;

  @Column({ type: 'int', default: 0 })
  latePayments: number;

  @Column({ type: 'int', default: 0 })
  collections: number;

  @Column({ type: 'int', default: 0 })
  inquiries: number;

  @Column({ type: 'jsonb', nullable: true })
  paymentHistory: any;

  @Column({ type: 'jsonb', nullable: true })
  creditFactors: any;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @OneToOne(() => User, (user) => user.id)
  @JoinColumn({ name: 'userId' })
  user: User;

  @OneToMany(() => CreditAccount, (account) => account.creditProfile)
  accounts: CreditAccount[];

  // Virtual properties
  get creditScoreCategory(): string {
    if (this.creditScore >= 800) return 'excellent';
    if (this.creditScore >= 740) return 'very_good';
    if (this.creditScore >= 670) return 'good';
    if (this.creditScore >= 580) return 'fair';
    return 'poor';
  }

  get isGoodCredit(): boolean {
    return this.creditScore >= 670;
  }
} 