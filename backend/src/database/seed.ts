import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User, UserRole } from '../users/entities/user.entity';
import { CreditProfile } from '../credit/entities/credit-profile.entity';
import { CreditAccount } from '../credit/entities/credit-account.entity';
import { Dispute, DisputeStatus, DisputeType, DisputeReason } from '../disputes/entities/dispute.entity';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const userRepository = app.get(getRepositoryToken(User));
  const creditProfileRepository = app.get(getRepositoryToken(CreditProfile));
  const creditAccountRepository = app.get(getRepositoryToken(CreditAccount));
  const disputeRepository = app.get(getRepositoryToken(Dispute));

  console.log('🌱 Starting database seeding...');

  // Create sample users
  const users = [
    {
      firstName: 'John',
      lastName: 'Doe',
      email: 'user@example.com',
      password: 'password123',
      role: UserRole.USER,
    },
    {
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'john@example.com',
      password: 'password123',
      role: UserRole.USER,
    },
    {
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@example.com',
      password: 'admin123',
      role: UserRole.ADMIN,
    },
    {
      firstName: 'Manager',
      lastName: 'User',
      email: 'manager@example.com',
      password: 'admin123',
      role: UserRole.ADMIN,
    },
  ];

  const createdUsers = [];
  for (const userData of users) {
    const existingUser = await userRepository.findOne({
      where: { email: userData.email },
    });

    if (!existingUser) {
      const user = userRepository.create(userData);
      const savedUser = await userRepository.save(user);
      createdUsers.push(savedUser);
      console.log(`✅ Created user: ${userData.email}`);
    } else {
      createdUsers.push(existingUser);
      console.log(`⏭️  User already exists: ${userData.email}`);
    }
  }

  // Create sample disputes
  const disputes = [
    {
      userId: createdUsers[0].id,
      accountName: 'Chase Bank Credit Card',
      creditorName: 'Chase Bank',
      accountNumber: '1234567890',
      disputeType: DisputeType.IDENTITY_THEFT,
      disputeReason: DisputeReason.NOT_MINE,
      description: 'This account is not mine and I believe it is a result of identity theft.',
      evidence: 'I have filed a police report and contacted the FTC.',
      status: DisputeStatus.SUBMITTED,
    },
    {
      userId: createdUsers[1].id,
      accountName: 'Bank of America Loan',
      creditorName: 'Bank of America',
      accountNumber: '0987654321',
      disputeType: DisputeType.INCORRECT_INFORMATION,
      disputeReason: DisputeReason.INCORRECT_BALANCE,
      description: 'The balance reported on this account is incorrect.',
      evidence: 'I have bank statements showing the correct balance.',
      status: DisputeStatus.UNDER_REVIEW,
    },
    {
      userId: createdUsers[0].id,
      accountName: 'Wells Fargo Mortgage',
      creditorName: 'Wells Fargo',
      accountNumber: '1122334455',
      disputeType: DisputeType.FRAUD,
      disputeReason: DisputeReason.FRAUDULENT_ACTIVITY,
      description: 'This account was opened fraudulently without my knowledge.',
      evidence: 'I have never applied for a mortgage with Wells Fargo.',
      status: DisputeStatus.PENDING,
    },
  ];

  for (const disputeData of disputes) {
    const existingDispute = await disputeRepository.findOne({
      where: {
        userId: disputeData.userId,
        accountNumber: disputeData.accountNumber,
      },
    });

    if (!existingDispute) {
      const dispute = disputeRepository.create(disputeData);
      await disputeRepository.save(dispute);
      console.log(`✅ Created dispute for account: ${disputeData.accountNumber}`);
    } else {
      console.log(`⏭️  Dispute already exists for account: ${disputeData.accountNumber}`);
    }
  }

  console.log('🎉 Database seeding completed!');
  console.log('\n📋 Sample User Credentials:');
  console.log('Regular Users:');
  console.log('- Email: user@example.com | Password: password123');
  console.log('- Email: john@example.com | Password: password123');
  console.log('\nAdmin Users:');
  console.log('- Email: admin@example.com | Password: admin123');
  console.log('- Email: manager@example.com | Password: admin123');

  await app.close();
}

bootstrap().catch(console.error); 