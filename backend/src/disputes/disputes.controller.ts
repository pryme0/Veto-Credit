import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { DisputesService } from './disputes.service';
import { CreateDisputeDto, UpdateDisputeStatusDto, DisputeResponseDto } from './dto/dispute.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { DisputeStatus } from './entities/dispute.entity';

@ApiTags('disputes')
@Controller('disputes')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class DisputesController {
  constructor(private readonly disputesService: DisputesService) {}

  @Post('create')
  @ApiOperation({ summary: 'Create a new dispute' })
  @ApiResponse({ status: 201, description: 'Dispute created successfully', type: DisputeResponseDto })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @Roles(UserRole.USER, UserRole.ADMIN)
  async createDispute(@Body() createDisputeDto: CreateDisputeDto, @Request() req) {
    return this.disputesService.createDispute(req.user.id, createDisputeDto);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get dispute history for current user' })
  @ApiResponse({ status: 200, description: 'Dispute history retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @Roles(UserRole.USER, UserRole.ADMIN)
  async getDisputeHistory(@Request() req) {
    if (req.user.role === UserRole.ADMIN) {
      return this.disputesService.getAllDisputes();
    }
    return this.disputesService.getDisputesByUser(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get dispute by ID' })
  @ApiParam({ name: 'id', description: 'Dispute ID' })
  @ApiResponse({ status: 200, description: 'Dispute retrieved successfully', type: DisputeResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Dispute not found' })
  @Roles(UserRole.USER, UserRole.ADMIN)
  async getDispute(@Param('id') id: string, @Request() req) {
    const userId = req.user.role === UserRole.ADMIN ? undefined : req.user.id;
    return this.disputesService.getDisputeById(id, userId);
  }

  @Put(':id/status')
  @ApiOperation({ summary: 'Update dispute status (Admin only)' })
  @ApiParam({ name: 'id', description: 'Dispute ID' })
  @ApiResponse({ status: 200, description: 'Dispute status updated successfully', type: DisputeResponseDto })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Dispute not found' })
  @Roles(UserRole.ADMIN)
  async updateDisputeStatus(
    @Param('id') id: string,
    @Body() updateDisputeStatusDto: UpdateDisputeStatusDto,
    @Request() req,
  ) {
    return this.disputesService.updateDisputeStatus(id, updateDisputeStatusDto, req.user.id);
  }

  @Post(':id/submit')
  @ApiOperation({ summary: 'Submit a dispute for review' })
  @ApiParam({ name: 'id', description: 'Dispute ID' })
  @ApiResponse({ status: 200, description: 'Dispute submitted successfully', type: DisputeResponseDto })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Dispute not found' })
  @Roles(UserRole.USER, UserRole.ADMIN)
  async submitDispute(@Param('id') id: string, @Request() req) {
    const userId = req.user.role === UserRole.ADMIN ? undefined : req.user.id;
    return this.disputesService.submitDispute(id, req.user.id);
  }

  @Get('status/:status')
  @ApiOperation({ summary: 'Get disputes by status (Admin only)' })
  @ApiParam({ name: 'status', enum: DisputeStatus, description: 'Dispute status' })
  @ApiResponse({ status: 200, description: 'Disputes retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @Roles(UserRole.ADMIN)
  async getDisputesByStatus(@Param('status') status: DisputeStatus) {
    return this.disputesService.getDisputesByStatus(status);
  }

  @Post(':id/generate-letter')
  @ApiOperation({ summary: 'Generate AI-powered dispute letter' })
  @ApiParam({ name: 'id', description: 'Dispute ID' })
  @ApiResponse({ status: 200, description: 'Dispute letter generated successfully', type: DisputeResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Dispute not found' })
  @Roles(UserRole.USER, UserRole.ADMIN)
  async generateDisputeLetter(@Param('id') id: string, @Request() req) {
    const userId = req.user.role === UserRole.ADMIN ? undefined : req.user.id;
    return this.disputesService.generateDisputeLetter(id, req.user.id);
  }

  @Post(':id/export-pdf')
  @ApiOperation({ summary: 'Export dispute letter as PDF' })
  @ApiParam({ name: 'id', description: 'Dispute ID' })
  @ApiResponse({ status: 200, description: 'PDF exported successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Dispute not found' })
  @Roles(UserRole.USER, UserRole.ADMIN)
  async exportDisputeLetter(@Param('id') id: string, @Request() req) {
    const userId = req.user.role === UserRole.ADMIN ? undefined : req.user.id;
    return this.disputesService.exportDisputeLetter(id, req.user.id);
  }

  @Get('stats/overview')
  @ApiOperation({ summary: 'Get dispute statistics (Admin only)' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @Roles(UserRole.ADMIN)
  async getDisputeStats() {
    return this.disputesService.getDisputeStats();
  }
} 