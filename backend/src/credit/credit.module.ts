import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreditController } from './credit.controller';
import { CreditService } from './credit.service';
import { CreditProfile } from './entities/credit-profile.entity';
import { CreditAccount } from './entities/credit-account.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CreditProfile, CreditAccount])],
  controllers: [CreditController],
  providers: [CreditService],
  exports: [CreditService],
})
export class CreditModule {} 