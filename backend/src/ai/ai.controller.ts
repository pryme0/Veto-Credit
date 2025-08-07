import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Res,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { AiService } from "./ai.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { UserRole } from "../users/entities/user.entity";
import { DisputeType } from "@/disputes/entities/dispute.entity";
import { IsString, IsOptional, IsEnum, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { Response } from "express";

export class DisputeDataDto {
  @IsString()
  userId: string;

  @IsString()
  accountName: string;

  @IsString()
  creditorName: string;

  @IsOptional()
  @IsString()
  accountNumber?: string;

  @IsEnum(DisputeType)
  disputeType: DisputeType;

  @IsString()
  description: string;
}

export class GenerateLetterDto {
  @IsString()
  prompt: string;

  @ValidateNested()
  @Type(() => DisputeDataDto)
  disputeData: DisputeDataDto;
}

export class ExportPdfDto {
  @IsString()
  content: string;

  @ValidateNested()
  @Type(() => DisputeDataDto)
  disputeData: DisputeDataDto;
}

@ApiTags("ai")
@Controller("ai")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post("generate-letter")
  @ApiOperation({ summary: "Generate AI-powered dispute letter" })
  @ApiResponse({ status: 200, description: "Letter generated successfully" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @Roles(UserRole.USER, UserRole.ADMIN)
  async generateLetter(@Body() generateLetterDto: GenerateLetterDto) {
    const { prompt, disputeData } = generateLetterDto;
    return this.aiService.generateDisputeLetter(prompt, disputeData);
  }

  @Post("export-pdf")
  @ApiOperation({ summary: "Export content as base64 PDF" })
  @ApiResponse({ status: 200, description: "PDF exported successfully" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @Roles(UserRole.USER, UserRole.ADMIN)
  async exportPdf(@Body() exportPdfDto: ExportPdfDto) {
    const { content, disputeData } = exportPdfDto;
    const pdfBuffer = await this.aiService.exportToPdfBuffer(
      content,
      disputeData
    );
    const base64Pdf = pdfBuffer.toString("base64");
    return { base64Pdf };
  }
}
