import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import OpenAI from "openai";
import * as PDFDocument from "pdfkit";
import * as fs from "fs";
import * as path from "path";
import { Dispute } from "../disputes/entities/dispute.entity";
import { DisputeDataDto } from "./ai.controller";

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private openai: OpenAI | null = null;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get("OPENAI_API_KEY");
    const baseURL = this.configService.get("OPEN_AI_BASE_URL");

    if (apiKey) {
      this.openai = new OpenAI({
        apiKey,
        baseURL,
      });
    }
  }

  async generateDisputeLetter(
    instruction: string,
    disputeData: DisputeDataDto
  ): Promise<string> {
    const { creditorName, accountName, accountNumber, description } =
      disputeData;

    const prompt = `
You are a credit repair specialist writing a dispute letter.

Details:
- Creditor Name: ${creditorName}
- Account Name: ${accountName}
- Account Number: ${accountNumber || "N/A"}
- Dispute Description: ${description}

Instruction: ${instruction}
`;

    try {
      if (!this.openai) {
        this.logger.warn("OpenAI not configured, using mock generator.");
        return await this.mockGenerate(prompt, disputeData);
      }

      this.logger.log(
        `Generating dispute letter for account: ${accountNumber || "N/A"}`
      );
      return await this.openAIGenerate(prompt, disputeData);
    } catch (error) {
      this.logger.error(
        "Failed to generate dispute letter with OpenAI. Falling back to mock response.",
        error
      );
      return await this.mockGenerate(prompt, disputeData);
    }
  }

  async exportToPdfBuffer(
    content: string,
    dispute: DisputeDataDto
  ): Promise<Buffer> {
    const doc = new PDFDocument();
    const chunks: Buffer[] = [];

    doc.on("data", (chunk) => chunks.push(chunk));

    return new Promise((resolve, reject) => {
      doc.on("end", () => {
        const result = Buffer.concat(chunks);
        resolve(result);
      });

      // Add PDF content
      doc.fontSize(18).text("Credit Dispute Letter", { align: "center" });
      doc.moveDown();

      doc.fontSize(12).text(`Date: ${new Date().toLocaleDateString()}`);
      doc.moveDown();

      doc.fontSize(12).text(`To: ${dispute.creditorName}`);
      doc.text(`Re: Account ${dispute.accountNumber || "N/A"}`);
      doc.moveDown();

      doc.fontSize(11).text(content, { align: "justify" });
      doc.moveDown();

      doc.moveDown();

      doc.end();
    });
  }

  private async openAIGenerate(
    prompt: string,
    disputeData: DisputeDataDto
  ): Promise<string> {
    if (!this.openai) {
      throw new Error("OpenAI not configured");
    }

    const completion = await this.openai.chat.completions.create({
      model: this.configService.get("OPENAI_MODEL", "gpt-3.5-turbo"),
      messages: [
        {
          role: "system",
          content:
            "You are a professional credit dispute specialist. Generate formal, legally-sound dispute letters that are professional and comprehensive.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: parseInt(this.configService.get("OPENAI_MAX_TOKENS", "1000")),
      temperature: 0.7,
    });

    return (
      completion.choices[0]?.message?.content || "Unable to generate letter"
    );
  }

  private async mockGenerate(
    prompt: string,
    disputeData: DisputeDataDto
  ): Promise<string> {
    const templates = {
      [disputeData.disputeType]: this.getDisputeTypeTemplate(
        disputeData.disputeType,
        disputeData
      ),
    };

    const template =
      templates[disputeData.disputeType] || this.getDefaultTemplate();

    return this.fillTemplate(template, disputeData);
  }

  private getDisputeTypeTemplate(
    disputeType: string,
    dispute: DisputeDataDto
  ): string {
    const templates = {
      identity_theft: `
Dear [Creditor Name],

I am writing to dispute the following account that appears on my credit report:

Account Name: ${dispute.accountName}
Account Number: [Account Number]
Creditor: [Creditor Name]

This account is not mine and I believe it is a result of identity theft. I have never opened an account with your company, nor have I authorized anyone to open an account in my name.

I am requesting that you investigate this matter and remove this account from my credit report. I have enclosed copies of my identification and any supporting documentation.

Please provide me with written confirmation that this account has been removed from my credit report and that no further collection attempts will be made.

      `,
      incorrect_information: `
Dear ${dispute.creditorName}

I am writing to dispute the following information that appears on my credit report:

Account Name: [Account Name]
Account Number: [Account Number]
Creditor: [Creditor Name]

The information you are reporting is incorrect. Specifically, [describe the incorrect information].

I am requesting that you investigate this matter and correct the inaccurate information. Please provide me with written confirmation of the corrections made.

      `,
      fraud: `
Dear ${dispute.creditorName}

I am writing to dispute the following account that appears on my credit report:

Account Name: [Account Name]
Account Number: [Account Number]
Creditor: [Creditor Name]

I believe this account was opened fraudulently. I have never applied for or authorized this account.

I am requesting that you investigate this matter and remove this fraudulent account from my credit report. I have filed a police report and contacted the Federal Trade Commission regarding this matter.

Please provide me with written confirmation that this account has been removed from my credit report.

      `,
    };

    return templates[disputeType] || this.getDefaultTemplate();
  }

  private getDefaultTemplate(): string {
    return `

I am writing to dispute the following account that appears on my credit report:

Account Name: 
Account Number: [Account Number]
Creditor: [Creditor Name]

[Description of the dispute]

I am requesting that you investigate this matter and take appropriate action. Please provide me with written confirmation of your findings and any actions taken.

    `;
  }

  private fillTemplate(template: string, disputeData: DisputeDataDto): string {
    return template
      .replace("[Creditor Name]", disputeData.creditorName)
      .replace("[Account Name]", disputeData.accountName)
      .replace("[Account Number]", disputeData.accountNumber || "N/A")
      .replace("[Description of the dispute]", disputeData.description)
      .replace("[Your Name]", "Consumer");
  }
}
