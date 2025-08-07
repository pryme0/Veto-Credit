import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreditProfile } from './entities/credit-profile.entity';
import { CreditAccount, AccountType, AccountStatus } from './entities/credit-account.entity';
import { CreditProvider } from './interfaces/credit-provider.interface';
import { MockCreditProvider } from './providers/mock-credit.provider';

@Injectable()
export class CreditService {
  private creditProvider: CreditProvider;

  constructor(
    @InjectRepository(CreditProfile)
    private readonly creditProfileRepository: Repository<CreditProfile>,
    @InjectRepository(CreditAccount)
    private readonly creditAccountRepository: Repository<CreditAccount>,
  ) {
    // Use mock provider for now, can be easily switched to real provider
    this.creditProvider = new MockCreditProvider();
  }

  async getCreditProfile(userId: string): Promise<CreditProfile> {
    let profile = await this.creditProfileRepository.findOne({
      where: { userId },
      relations: ['accounts'],
    });

    if (!profile) {
      // Generate mock credit profile
      profile = await this.generateMockCreditProfile(userId);
    }

    return profile;
  }

  async getCreditAccounts(userId: string): Promise<CreditAccount[]> {
    const profile = await this.getCreditProfile(userId);
    return profile.accounts;
  }

  async refreshCreditData(userId: string): Promise<CreditProfile> {
    // In a real implementation, this would call the credit provider API
    const mockData = await this.creditProvider.getCreditProfile(userId);
    
    let profile = await this.creditProfileRepository.findOne({
      where: { userId },
    });

    if (profile) {
      // Update existing profile
      Object.assign(profile, mockData);
      await this.creditProfileRepository.save(profile);
    } else {
      // Create new profile
      profile = this.creditProfileRepository.create({
        userId,
        ...mockData,
      });
      await this.creditProfileRepository.save(profile);
    }

    // Update or create accounts
    const accounts = await this.creditProvider.getCreditAccounts(userId);
    for (const accountData of accounts) {
      let account = await this.creditAccountRepository.findOne({
        where: { 
          creditProfileId: profile.id,
          accountNumber: accountData.accountNumber,
        },
      });

      if (account) {
        Object.assign(account, accountData);
        await this.creditAccountRepository.save(account);
      } else {
        account = this.creditAccountRepository.create({
          creditProfileId: profile.id,
          ...accountData,
        });
        await this.creditAccountRepository.save(account);
      }
    }

    return this.getCreditProfile(userId);
  }

  private async generateMockCreditProfile(userId: string): Promise<CreditProfile> {
    const mockData = await this.creditProvider.getCreditProfile(userId);
    
    const profile = this.creditProfileRepository.create({
      userId,
      ...mockData,
    });

    await this.creditProfileRepository.save(profile);

    // Generate mock accounts
    const accounts = await this.creditProvider.getCreditAccounts(userId);
    for (const accountData of accounts) {
      const account = this.creditAccountRepository.create({
        creditProfileId: profile.id,
        ...accountData,
      });
      await this.creditAccountRepository.save(account);
    }

    return profile;
  }

  async getCreditScore(userId: string): Promise<number> {
    const profile = await this.getCreditProfile(userId);
    return profile.creditScore;
  }

  async getCreditUtilization(userId: string): Promise<number> {
    const profile = await this.getCreditProfile(userId);
    return profile.creditUtilization;
  }

  async getPaymentHistory(userId: string): Promise<any> {
    const profile = await this.getCreditProfile(userId);
    return profile.paymentHistory;
  }
} 