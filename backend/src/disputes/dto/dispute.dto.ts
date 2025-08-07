import { IsString, IsEnum, IsOptional, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DisputeType, DisputeReason, DisputeStatus } from '../entities/dispute.entity';

export class CreateDisputeDto {
  @ApiProperty({ example: 'Chase Bank Credit Card' })
  @IsString()
  accountName: string;

  @ApiProperty({ example: 'Chase Bank' })
  @IsString()
  creditorName: string;

  @ApiPropertyOptional({ example: '1234567890' })
  @IsOptional()
  @IsString()
  accountNumber?: string;

  @ApiProperty({ enum: DisputeType })
  @IsEnum(DisputeType)
  disputeType: DisputeType;

  @ApiProperty({ enum: DisputeReason })
  @IsEnum(DisputeReason)
  disputeReason: DisputeReason;

  @ApiProperty({ example: 'This account is not mine and I believe it is a result of identity theft.' })
  @IsString()
  description: string;

  @ApiPropertyOptional({ example: 'I have filed a police report and contacted the FTC.' })
  @IsOptional()
  @IsString()
  evidence?: string;

  @ApiPropertyOptional()
  @IsOptional()
  supportingDocuments?: any;
}

export class UpdateDisputeStatusDto {
  @ApiProperty({ enum: DisputeStatus })
  @IsEnum(DisputeStatus)
  status: DisputeStatus;

  @ApiPropertyOptional({ example: 'Dispute approved after review of submitted evidence.' })
  @IsOptional()
  @IsString()
  adminNotes?: string;

  @ApiPropertyOptional({ example: 'Dispute resolved in favor of consumer.' })
  @IsOptional()
  @IsString()
  resolution?: string;
}

export class DisputeResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  accountName: string;

  @ApiProperty()
  creditorName: string;

  @ApiProperty()
  accountNumber: string;

  @ApiProperty({ enum: DisputeType })
  disputeType: DisputeType;

  @ApiProperty({ enum: DisputeReason })
  disputeReason: DisputeReason;

  @ApiProperty({ enum: DisputeStatus })
  status: DisputeStatus;

  @ApiProperty()
  description: string;

  @ApiProperty()
  evidence: string;

  @ApiProperty()
  adminNotes: string;

  @ApiProperty()
  reviewedBy: string;

  @ApiProperty()
  reviewedAt: Date;

  @ApiProperty()
  resolution: string;

  @ApiProperty()
  aiGeneratedLetter: string;

  @ApiProperty()
  pdfPath: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
} 