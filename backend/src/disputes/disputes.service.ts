import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Dispute, DisputeStatus } from "./entities/dispute.entity";
import { CreateDisputeDto, UpdateDisputeStatusDto } from "./dto/dispute.dto";
import { AiService } from "../ai/ai.service";

@Injectable()
export class DisputesService {
  constructor(
    @InjectRepository(Dispute)
    private readonly disputeRepository: Repository<Dispute>,
    private readonly aiService: AiService
  ) {}

  async createDispute(
    userId: string,
    createDisputeDto: CreateDisputeDto
  ): Promise<Dispute> {
    const dispute = this.disputeRepository.create({
      userId,
      ...createDisputeDto,
      status: DisputeStatus.PENDING,
    });

    return this.disputeRepository.save(dispute);
  }

  async getDisputeById(id: string, userId?: string): Promise<Dispute> {
    const where: any = { id };
    if (userId) {
      where.userId = userId;
    }

    const dispute = await this.disputeRepository.findOne({
      where,
      relations: ["user", "reviewer"],
    });

    if (!dispute) {
      throw new NotFoundException("Dispute not found");
    }

    return dispute;
  }

  async getDisputesByUser(userId: string): Promise<Dispute[]> {
    return this.disputeRepository.find({
      where: { userId },
      relations: ["user", "reviewer"],
      order: { createdAt: "DESC" },
    });
  }

  async getAllDisputes(): Promise<Dispute[]> {
    return this.disputeRepository.find({
      relations: ["user", "reviewer"],
      order: { createdAt: "DESC" },
    });
  }

  async getDisputesByStatus(status: DisputeStatus): Promise<Dispute[]> {
    return this.disputeRepository.find({
      where: { status },
      relations: ["user", "reviewer"],
      order: { createdAt: "DESC" },
    });
  }

  async submitDispute(id: string, userId: string): Promise<Dispute> {
    const dispute = await this.getDisputeById(id, userId);

    if (!dispute.canBeSubmitted) {
      throw new BadRequestException(
        "Dispute cannot be submitted in current status"
      );
    }

    dispute.submit();
    return this.disputeRepository.save(dispute);
  }

  async updateDisputeStatus(
    id: string,
    updateDisputeStatusDto: UpdateDisputeStatusDto,
    reviewerId: string
  ): Promise<Dispute> {
    const dispute = await this.getDisputeById(id);

    const { status, adminNotes, resolution } = updateDisputeStatusDto;

    // Update status based on the new status
    switch (status) {
      case DisputeStatus.SUBMITTED:
        if (!dispute.canBeSubmitted) {
          throw new BadRequestException(
            "Dispute cannot be submitted in current status"
          );
        }
        dispute.submit();
        break;

      case DisputeStatus.UNDER_REVIEW:
        if (!dispute.canBeReviewed) {
          throw new BadRequestException(
            "Dispute cannot be reviewed in current status"
          );
        }
        dispute.startReview(reviewerId);
        break;

      case DisputeStatus.RESOLVED:
        if (!dispute.canBeResolved) {
          throw new BadRequestException(
            "Dispute cannot be resolved in current status"
          );
        }
        dispute.resolve(resolution || "Dispute resolved");
        break;

      case DisputeStatus.REJECTED:
        if (!dispute.canBeRejected) {
          throw new BadRequestException(
            "Dispute cannot be rejected in current status"
          );
        }
        dispute.reject(resolution || "Dispute rejected");
        break;

      default:
        throw new BadRequestException("Invalid status transition");
    }

    // Update admin notes if provided
    if (adminNotes) {
      dispute.adminNotes = adminNotes;
    }

    return this.disputeRepository.save(dispute);
  }

  async generateDisputeLetter(id: string, userId: string): Promise<Dispute> {
    const dispute = await this.getDisputeById(id, userId);

    if (!dispute.aiGeneratedLetter) {
      const prompt = this.buildDisputeLetterPrompt(dispute);
      const letter = await this.aiService.generateDisputeLetter(
        prompt,
        dispute
      );

      dispute.aiGeneratedLetter = letter;
      await this.disputeRepository.save(dispute);
    }

    return dispute;
  }

  async exportDisputeLetter(
    id: string,
    userId: string
  ): Promise<Buffer<ArrayBufferLike>> {
    const dispute = await this.getDisputeById(id, userId);

    if (!dispute.aiGeneratedLetter) {
      await this.generateDisputeLetter(id, userId);
    }

    const pdfPath = await this.aiService.exportToPdfBuffer(
      dispute.aiGeneratedLetter,
      dispute
    );

    await this.disputeRepository.save(dispute);

    return pdfPath;
  }

  async getDisputeStats(): Promise<any> {
    const [total, pending, submitted, underReview, resolved, rejected] =
      await Promise.all([
        this.disputeRepository.count(),
        this.disputeRepository.count({
          where: { status: DisputeStatus.PENDING },
        }),
        this.disputeRepository.count({
          where: { status: DisputeStatus.SUBMITTED },
        }),
        this.disputeRepository.count({
          where: { status: DisputeStatus.UNDER_REVIEW },
        }),
        this.disputeRepository.count({
          where: { status: DisputeStatus.RESOLVED },
        }),
        this.disputeRepository.count({
          where: { status: DisputeStatus.REJECTED },
        }),
      ]);

    return {
      total,
      pending,
      submitted,
      underReview,
      resolved,
      rejected,
    };
  }

  private buildDisputeLetterPrompt(dispute: Dispute): string {
    return `
Generate a professional credit dispute letter for the following dispute:

Account Information:
- Account Name: ${dispute.accountName}
- Creditor: ${dispute.creditorName}
- Account Number: ${dispute.accountNumber || "N/A"}

Dispute Details:
- Type: ${dispute.disputeType}
- Reason: ${dispute.disputeReason}
- Description: ${dispute.description}
- Evidence: ${dispute.evidence || "None provided"}

Please create a formal, professional dispute letter that:
1. Clearly identifies the disputed account
2. Explains the reason for the dispute
3. Requests investigation and correction
4. Maintains a professional and respectful tone
5. Includes all necessary contact information
6. Follows standard business letter format

The letter should be comprehensive and legally sound.
    `.trim();
  }
}
