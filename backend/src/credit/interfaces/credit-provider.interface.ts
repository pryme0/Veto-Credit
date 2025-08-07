import { CreditProfile } from '../entities/credit-profile.entity';
import { CreditAccount } from '../entities/credit-account.entity';

export interface CreditProvider {
  getCreditProfile(userId: string): Promise<Partial<CreditProfile>>;
  getCreditAccounts(userId: string): Promise<Partial<CreditAccount>[]>;
  getCreditScore(userId: string): Promise<number>;
} 