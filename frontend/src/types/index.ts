export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface CreditProfile {
  id: string;
  userId: string;
  creditScore: number;
  reportDate: Date;
  totalAccounts: number;
  openAccounts: number;
  totalBalance: number;
  totalCreditLimit: number;
  creditUtilization: number;
  latePayments: number;
  collections: number;
  inquiries: number;
  paymentHistory: any;
  creditFactors: any;
  createdAt: Date;
  updatedAt: Date;
  accounts: CreditAccount[];
}

export interface CreditAccount {
  id: string;
  creditProfileId: string;
  accountName: string;
  creditorName: string;
  accountNumber?: string;
  accountType: AccountType;
  status: AccountStatus;
  balance: number;
  creditLimit: number;
  monthlyPayment: number;
  openDate?: Date;
  closeDate?: Date;
  lastPaymentDate?: Date;
  lastPaymentAmount?: number;
  latePayments: number;
  daysLate: number;
  paymentHistory: any;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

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

export interface Dispute {
  id: string;
  userId: string;
  accountName: string;
  creditorName: string;
  accountNumber?: string;
  disputeType: DisputeType;
  disputeReason: DisputeReason;
  status: DisputeStatus;
  description: string;
  evidence?: string;
  supportingDocuments?: any;
  adminNotes?: string;
  reviewedBy?: string;
  reviewedAt?: Date;
  resolution?: string;
  aiGeneratedLetter?: string;
  pdfPath?: string;
  metadata?: any;
  createdAt: Date;
  updatedAt: Date;
  user?: User;
  reviewer?: User;
}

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

export interface CreateDisputeRequest {
  accountName: string;
  creditorName: string;
  accountNumber?: string;
  disputeType: DisputeType;
  disputeReason: DisputeReason;
  description: string;
  evidence?: string;
  supportingDocuments?: any;
}

export interface UpdateDisputeStatusRequest {
  status: DisputeStatus;
  adminNotes?: string;
  resolution?: string;
}

export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
} 