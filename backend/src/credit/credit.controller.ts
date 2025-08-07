import {
  Controller,
  Get,
  Param,
  UseGuards,
  Request,
  Post,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { CreditService } from './credit.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('credit')
@Controller('credit-profile')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class CreditController {
  constructor(private readonly creditService: CreditService) {}

  @Get(':userId')
  @ApiOperation({ summary: 'Get user credit profile' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Credit profile retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @Roles(UserRole.USER, UserRole.ADMIN)
  async getCreditProfile(@Param('userId') userId: string, @Request() req) {
    // Users can only access their own profile, admins can access any profile
    if (req.user.role !== UserRole.ADMIN && req.user.id !== userId) {
      throw new Error('Unauthorized access to credit profile');
    }
    
    return this.creditService.getCreditProfile(userId);
  }

  @Get(':userId/accounts')
  @ApiOperation({ summary: 'Get user credit accounts' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Credit accounts retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @Roles(UserRole.USER, UserRole.ADMIN)
  async getCreditAccounts(@Param('userId') userId: string, @Request() req) {
    // Users can only access their own accounts, admins can access any accounts
    if (req.user.role !== UserRole.ADMIN && req.user.id !== userId) {
      throw new Error('Unauthorized access to credit accounts');
    }
    
    return this.creditService.getCreditAccounts(userId);
  }

  @Post(':userId/refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh credit data from provider' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Credit data refreshed successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @Roles(UserRole.USER, UserRole.ADMIN)
  async refreshCreditData(@Param('userId') userId: string, @Request() req) {
    // Users can only refresh their own data, admins can refresh any data
    if (req.user.role !== UserRole.ADMIN && req.user.id !== userId) {
      throw new Error('Unauthorized access to refresh credit data');
    }
    
    return this.creditService.refreshCreditData(userId);
  }

  @Get(':userId/score')
  @ApiOperation({ summary: 'Get user credit score' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Credit score retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @Roles(UserRole.USER, UserRole.ADMIN)
  async getCreditScore(@Param('userId') userId: string, @Request() req) {
    // Users can only access their own score, admins can access any score
    if (req.user.role !== UserRole.ADMIN && req.user.id !== userId) {
      throw new Error('Unauthorized access to credit score');
    }
    
    const score = await this.creditService.getCreditScore(userId);
    return { creditScore: score };
  }

  @Get(':userId/utilization')
  @ApiOperation({ summary: 'Get user credit utilization' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Credit utilization retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @Roles(UserRole.USER, UserRole.ADMIN)
  async getCreditUtilization(@Param('userId') userId: string, @Request() req) {
    // Users can only access their own utilization, admins can access any utilization
    if (req.user.role !== UserRole.ADMIN && req.user.id !== userId) {
      throw new Error('Unauthorized access to credit utilization');
    }
    
    const utilization = await this.creditService.getCreditUtilization(userId);
    return { creditUtilization: utilization };
  }

  @Get(':userId/payment-history')
  @ApiOperation({ summary: 'Get user payment history' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Payment history retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @Roles(UserRole.USER, UserRole.ADMIN)
  async getPaymentHistory(@Param('userId') userId: string, @Request() req) {
    // Users can only access their own history, admins can access any history
    if (req.user.role !== UserRole.ADMIN && req.user.id !== userId) {
      throw new Error('Unauthorized access to payment history');
    }
    
    return this.creditService.getPaymentHistory(userId);
  }
} 