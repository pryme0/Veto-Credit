import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum DisputeStatus {
  PENDING = 'pending',
  SUBMITTED = 'submitted',
  UNDER_REVIEW = 'under_review',
  RESOLVED = 'resolved',
  REJECTED = 'rejected',
}

export enum DisputeType {
  IDENTITY_THEFT = 'identity_theft',
  INCORRECT_INFORMATION = 'incorrect_information',
  FRAUD = 'fraud',
  DUPLICATE_ACCOUNT = 'duplicate_account',
  CLOSED_ACCOUNT = 'closed_account',
  OTHER = 'other',
}

export enum DisputeReason {
  NOT_MINE = 'not_mine',
  INCORRECT_BALANCE = 'incorrect_balance',
  INCORRECT_PAYMENT_HISTORY = 'incorrect_payment_history',
  INCORRECT_ACCOUNT_STATUS = 'incorrect_account_status',
  DUPLICATE_ENTRY = 'duplicate_entry',
  FRAUDULENT_ACTIVITY = 'fraudulent_activity',
  OTHER = 'other',
}

@Entity('disputes')
@Index(['userId', 'status'])
@Index(['status', 'createdAt'])
export class Dispute {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ length: 100 })
  accountName: string;

  @Column({ length: 100 })
  creditorName: string;

  @Column({ length: 50, nullable: true })
  accountNumber: string;

  @Column({
    type: 'enum',
    enum: DisputeType,
  })
  disputeType: DisputeType;

  @Column({
    type: 'enum',
    enum: DisputeReason,
  })
  disputeReason: DisputeReason;

  @Column({
    type: 'enum',
    enum: DisputeStatus,
    default: DisputeStatus.PENDING,
  })
  status: DisputeStatus;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text', nullable: true })
  evidence: string;

  @Column({ type: 'jsonb', nullable: true })
  supportingDocuments: any;

  @Column({ type: 'text', nullable: true })
  adminNotes: string;

  @Column({ type: 'uuid', nullable: true })
  reviewedBy: string;

  @Column({ type: 'timestamp', nullable: true })
  reviewedAt: Date;

  @Column({ type: 'text', nullable: true })
  resolution: string;

  @Column({ type: 'text', nullable: true })
  aiGeneratedLetter: string;

  @Column({ type: 'text', nullable: true })
  pdfPath: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: any;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @ManyToOne(() => User, (user) => user.disputes)
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'reviewedBy' })
  reviewer: User;

  // Virtual properties
  get isPending(): boolean {
    return this.status === DisputeStatus.PENDING;
  }

  get isSubmitted(): boolean {
    return this.status === DisputeStatus.SUBMITTED;
  }

  get isUnderReview(): boolean {
    return this.status === DisputeStatus.UNDER_REVIEW;
  }

  get isResolved(): boolean {
    return this.status === DisputeStatus.RESOLVED;
  }

  get isRejected(): boolean {
    return this.status === DisputeStatus.REJECTED;
  }

  get isTerminal(): boolean {
    return this.isResolved || this.isRejected;
  }

  get canBeSubmitted(): boolean {
    return this.isPending;
  }

  get canBeReviewed(): boolean {
    return this.isSubmitted || this.isUnderReview;
  }

  get canBeResolved(): boolean {
    return this.isUnderReview;
  }

  get canBeRejected(): boolean {
    return this.isPending || this.isSubmitted || this.isUnderReview;
  }

  // Methods
  submit(): void {
    if (!this.canBeSubmitted) {
      throw new Error('Dispute cannot be submitted in current status');
    }
    this.status = DisputeStatus.SUBMITTED;
  }

  startReview(reviewerId: string): void {
    if (!this.canBeReviewed) {
      throw new Error('Dispute cannot be reviewed in current status');
    }
    this.status = DisputeStatus.UNDER_REVIEW;
    this.reviewedBy = reviewerId;
    this.reviewedAt = new Date();
  }

  resolve(resolution: string): void {
    if (!this.canBeResolved) {
      throw new Error('Dispute cannot be resolved in current status');
    }
    this.status = DisputeStatus.RESOLVED;
    this.resolution = resolution;
  }

  reject(reason: string): void {
    if (!this.canBeRejected) {
      throw new Error('Dispute cannot be rejected in current status');
    }
    this.status = DisputeStatus.REJECTED;
    this.resolution = reason;
  }
} 