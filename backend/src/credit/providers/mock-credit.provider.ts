import { CreditProvider } from '../interfaces/credit-provider.interface';
import { CreditProfile } from '../entities/credit-profile.entity';
import { CreditAccount, AccountType, AccountStatus } from '../entities/credit-account.entity';

export class MockCreditProvider implements CreditProvider {
  async getCreditProfile(userId: string): Promise<Partial<CreditProfile>> {
    // Generate realistic credit score (normal distribution around 700)
    const creditScore = this.generateCreditScore();
    
    // Generate realistic account counts
    const totalAccounts = Math.floor(Math.random() * 8) + 3; // 3-10 accounts
    const openAccounts = Math.floor(Math.random() * (totalAccounts - 1)) + 1; // At least 1 open
    
    // Generate realistic balances and limits
    const totalBalance = this.generateBalance();
    const totalCreditLimit = this.generateCreditLimit();
    const creditUtilization = totalCreditLimit > 0 ? (totalBalance / totalCreditLimit) * 100 : 0;
    
    // Generate payment history
    const paymentHistory = this.generatePaymentHistory();
    
    // Generate credit factors
    const creditFactors = this.generateCreditFactors(creditScore);

    return {
      creditScore,
      reportDate: new Date(),
      totalAccounts,
      openAccounts,
      totalBalance,
      totalCreditLimit,
      creditUtilization,
      latePayments: Math.floor(Math.random() * 3), // 0-2 late payments
      collections: Math.floor(Math.random() * 2), // 0-1 collections
      inquiries: Math.floor(Math.random() * 5), // 0-4 inquiries
      paymentHistory,
      creditFactors,
    };
  }

  async getCreditAccounts(userId: string): Promise<Partial<CreditAccount>[]> {
    const accounts: Partial<CreditAccount>[] = [];
    const accountTypes = Object.values(AccountType);
    const creditorNames = [
      'Chase Bank',
      'Bank of America',
      'Wells Fargo',
      'Citibank',
      'American Express',
      'Capital One',
      'Discover',
      'US Bank',
      'PNC Bank',
      'TD Bank',
    ];

    // Generate 3-8 accounts
    const numAccounts = Math.floor(Math.random() * 6) + 3;
    
    for (let i = 0; i < numAccounts; i++) {
      const accountType = accountTypes[Math.floor(Math.random() * accountTypes.length)];
      const creditorName = creditorNames[Math.floor(Math.random() * creditorNames.length)];
      const status = this.generateAccountStatus();
      
      const account: Partial<CreditAccount> = {
        accountName: this.generateAccountName(accountType, creditorName),
        creditorName,
        accountNumber: this.generateAccountNumber(),
        accountType,
        status,
        balance: this.generateAccountBalance(accountType),
        creditLimit: this.generateAccountCreditLimit(accountType),
        monthlyPayment: this.generateMonthlyPayment(accountType),
        openDate: this.generateOpenDate(),
        closeDate: status === AccountStatus.CLOSED ? this.generateCloseDate() : null,
        lastPaymentDate: this.generateLastPaymentDate(),
        lastPaymentAmount: this.generateLastPaymentAmount(),
        latePayments: Math.floor(Math.random() * 3),
        daysLate: status === AccountStatus.DELINQUENT ? Math.floor(Math.random() * 90) + 30 : 0,
        paymentHistory: this.generateAccountPaymentHistory(),
        notes: this.generateAccountNotes(accountType, status),
      };

      accounts.push(account);
    }

    return accounts;
  }

  async getCreditScore(userId: string): Promise<number> {
    return this.generateCreditScore();
  }

  private generateCreditScore(): number {
    // Generate credit score with normal distribution around 700
    const mean = 700;
    const stdDev = 100;
    let score = 0;
    
    // Box-Muller transform for normal distribution
    for (let i = 0; i < 6; i++) {
      score += Math.random();
    }
    score = (score - 3) * stdDev + mean;
    
    // Clamp to valid range
    return Math.max(300, Math.min(850, Math.round(score)));
  }

  private generateBalance(): number {
    return Math.floor(Math.random() * 50000) + 1000; // $1,000 - $50,000
  }

  private generateCreditLimit(): number {
    return Math.floor(Math.random() * 100000) + 5000; // $5,000 - $100,000
  }

  private generatePaymentHistory(): any {
    const history = [];
    const months = 24;
    
    for (let i = 0; i < months; i++) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      
      history.push({
        month: date.toISOString().slice(0, 7),
        onTime: Math.random() > 0.1, // 90% on-time payments
        amount: Math.floor(Math.random() * 2000) + 100,
      });
    }
    
    return history;
  }

  private generateCreditFactors(creditScore: number): any {
    const factors = [];
    
    if (creditScore < 600) {
      factors.push({ factor: 'Payment History', impact: 'negative', description: 'Late payments affecting score' });
    }
    
    if (creditScore > 750) {
      factors.push({ factor: 'Credit Mix', impact: 'positive', description: 'Good mix of credit types' });
    }
    
    if (Math.random() > 0.7) {
      factors.push({ factor: 'Credit Utilization', impact: 'negative', description: 'High credit utilization' });
    }
    
    return factors;
  }

  private generateAccountName(accountType: AccountType, creditorName: string): string {
    const suffixes = {
      [AccountType.CREDIT_CARD]: ['Credit Card', 'Rewards Card', 'Cash Back Card'],
      [AccountType.LOAN]: ['Personal Loan', 'Signature Loan'],
      [AccountType.MORTGAGE]: ['Home Mortgage', 'First Mortgage'],
      [AccountType.AUTO_LOAN]: ['Auto Loan', 'Car Loan'],
      [AccountType.STUDENT_LOAN]: ['Student Loan', 'Education Loan'],
      [AccountType.PERSONAL_LOAN]: ['Personal Loan', 'Unsecured Loan'],
    };
    
    const suffix = suffixes[accountType][Math.floor(Math.random() * suffixes[accountType].length)];
    return `${creditorName} ${suffix}`;
  }

  private generateAccountNumber(): string {
    return Math.random().toString(36).substring(2, 10).toUpperCase();
  }

  private generateAccountStatus(): AccountStatus {
    const rand = Math.random();
    if (rand < 0.7) return AccountStatus.OPEN;
    if (rand < 0.85) return AccountStatus.CLOSED;
    if (rand < 0.95) return AccountStatus.DELINQUENT;
    return AccountStatus.IN_COLLECTION;
  }

  private generateAccountBalance(accountType: AccountType): number {
    const ranges = {
      [AccountType.CREDIT_CARD]: [0, 15000],
      [AccountType.LOAN]: [1000, 50000],
      [AccountType.MORTGAGE]: [50000, 500000],
      [AccountType.AUTO_LOAN]: [5000, 40000],
      [AccountType.STUDENT_LOAN]: [5000, 100000],
      [AccountType.PERSONAL_LOAN]: [1000, 25000],
    };
    
    const [min, max] = ranges[accountType];
    return Math.floor(Math.random() * (max - min)) + min;
  }

  private generateAccountCreditLimit(accountType: AccountType): number {
    if (accountType === AccountType.CREDIT_CARD) {
      return Math.floor(Math.random() * 20000) + 5000; // $5,000 - $25,000
    }
    return 0; // Other account types don't have credit limits
  }

  private generateMonthlyPayment(accountType: AccountType): number {
    const ranges = {
      [AccountType.CREDIT_CARD]: [25, 500],
      [AccountType.LOAN]: [100, 1000],
      [AccountType.MORTGAGE]: [800, 3000],
      [AccountType.AUTO_LOAN]: [200, 800],
      [AccountType.STUDENT_LOAN]: [100, 500],
      [AccountType.PERSONAL_LOAN]: [100, 800],
    };
    
    const [min, max] = ranges[accountType];
    return Math.floor(Math.random() * (max - min)) + min;
  }

  private generateOpenDate(): Date {
    const date = new Date();
    date.setFullYear(date.getFullYear() - Math.floor(Math.random() * 10) - 1);
    return date;
  }

  private generateCloseDate(): Date {
    const date = new Date();
    date.setMonth(date.getMonth() - Math.floor(Math.random() * 24));
    return date;
  }

  private generateLastPaymentDate(): Date {
    const date = new Date();
    date.setMonth(date.getMonth() - Math.floor(Math.random() * 3));
    return date;
  }

  private generateLastPaymentAmount(): number {
    return Math.floor(Math.random() * 1000) + 50;
  }

  private generateAccountPaymentHistory(): any {
    const history = [];
    const months = 12;
    
    for (let i = 0; i < months; i++) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      
      history.push({
        month: date.toISOString().slice(0, 7),
        status: Math.random() > 0.1 ? 'OK' : '30+',
        payment: Math.floor(Math.random() * 500) + 25,
      });
    }
    
    return history;
  }

  private generateAccountNotes(accountType: AccountType, status: AccountStatus): string {
    if (status === AccountStatus.DELINQUENT) {
      return 'Account is past due. Consider payment arrangement.';
    }
    
    if (status === AccountStatus.IN_COLLECTION) {
      return 'Account has been sent to collections.';
    }
    
    if (accountType === AccountType.CREDIT_CARD) {
      return 'Credit card account in good standing.';
    }
    
    return 'Account in good standing.';
  }
} 