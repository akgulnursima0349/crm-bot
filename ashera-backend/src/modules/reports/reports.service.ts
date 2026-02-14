import {
  Injectable,
  Logger,
  NotFoundException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { SlackService } from '../slack/slack.service';
import { NotionService } from '../notion/notion.service';

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => AiService))
    private readonly aiService: AiService,
    @Inject(forwardRef(() => SlackService))
    private readonly slackService: SlackService,
    @Inject(forwardRef(() => NotionService))
    private readonly notionService: NotionService,
  ) {}

  /**
   * Generate a report for a meeting using AI
   */
  async generateReport(
    meetingId: string,
    transcriptId: string,
    userId: string,
  ) {
    this.logger.log(`Generating report for meeting ${meetingId}`);

    // Get transcript with speakers
    const transcript = await this.prisma.transcript.findUnique({
      where: { id: transcriptId },
      include: { speakers: { orderBy: { orderIndex: 'asc' } } },
    });

    if (!transcript) {
      throw new NotFoundException('Transcript not found');
    }

    // Get meeting to know enabled tools
    const meeting = await this.prisma.meeting.findUnique({
      where: { id: meetingId },
    });

    if (!meeting) {
      throw new NotFoundException('Meeting not found');
    }

    // Get CRM data if available
    let crmData: string | undefined;
    if (meeting.enabledTools.includes('crm') && transcript.company) {
      const crmContact = await this.prisma.cRMContact.findFirst({
        where: { userId, company: transcript.company },
      });
      if (crmContact) {
        crmData = JSON.stringify(crmContact);
      }
    }

    // Get previous meetings with same company
    let previousMeetings: string | undefined;
    if (transcript.company) {
      const prevTranscripts = await this.prisma.transcript.findMany({
        where: {
          company: transcript.company,
          meeting: { userId },
          id: { not: transcriptId },
        },
        include: { report: true },
        orderBy: { createdAt: 'desc' },
        take: 3,
      });

      if (prevTranscripts.length > 0) {
        previousMeetings = prevTranscripts
          .map(
            (t) =>
              `[${t.createdAt.toISOString().split('T')[0]}] ${t.title}: ${t.report?.summary || 'No summary'}`,
          )
          .join('\n');
      }
    }

    // Build transcript text
    const transcriptText = transcript.speakers
      .map((s) => `[${s.timestamp}] ${s.name}: ${s.content}`)
      .join('\n');

    // Generate AI analysis
    const analysis = await this.aiService.generateReport(
      transcriptText,
      meeting.enabledTools,
      {
        sector: meeting.sector ?? undefined,
        purpose: meeting.purpose ?? undefined,
        previousMeetings,
        crmData,
      },
    );

    // Save report
    const report = await this.prisma.report.create({
      data: {
        meetingId,
        transcriptId,
        summary: analysis.summary,
        salesScore: analysis.salesScore,
        riskAnalysis: analysis.riskAnalysis,
        sentiment: analysis.sentiment,
        nextSteps: analysis.nextSteps,
        generalAnalysis: analysis.generalAnalysis,
        emotionAnalysis: analysis.emotionAnalysis,
        riskDetails: analysis.riskDetails,
        suggestions: analysis.suggestions,
      },
    });

    // Post-report integrations
    await this.handlePostReportIntegrations(userId, meeting, report, transcript);

    return report;
  }

  /**
   * List all reports for a user
   */
  async findAllByUser(userId: string) {
    const reports = await this.prisma.report.findMany({
      where: { meeting: { userId } },
      include: {
        transcript: { select: { id: true, title: true, company: true } },
        meeting: { select: { id: true, createdAt: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return reports.map((r) => ({
      id: r.id,
      transcriptId: r.transcriptId,
      summary: r.summary,
      salesScore: r.salesScore,
      riskAnalysis: r.riskAnalysis,
      sentiment: r.sentiment,
      nextSteps: r.nextSteps,
      title: r.transcript?.title,
      company: r.transcript?.company,
      date: r.meeting?.createdAt?.toISOString().split('T')[0],
    }));
  }

  /**
   * Get a single report by ID
   */
  async findById(id: string, userId: string) {
    const report = await this.prisma.report.findFirst({
      where: { id, meeting: { userId } },
      include: {
        transcript: {
          select: { id: true, title: true, company: true },
        },
      },
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    return report;
  }

  /**
   * Get report by transcript ID
   */
  async findByTranscriptId(transcriptId: string, userId: string) {
    const report = await this.prisma.report.findFirst({
      where: { transcriptId, meeting: { userId } },
      include: {
        transcript: {
          select: { id: true, title: true, company: true },
        },
      },
    });

    if (!report) {
      throw new NotFoundException('Report not found for this transcript');
    }

    return report;
  }

  /**
   * Handle post-report integrations (Slack, Notion)
   */
  private async handlePostReportIntegrations(
    userId: string,
    meeting: any,
    report: any,
    transcript: any,
  ) {
    try {
      // Send to Slack if enabled
      if (meeting.enabledTools.includes('slack')) {
        await this.slackService.sendMeetingSummary(userId, {
          title: transcript.title,
          summary: report.summary,
          salesScore: report.salesScore,
          sentiment: report.sentiment,
          nextSteps: report.nextSteps,
          riskAnalysis: report.riskAnalysis,
        });
      }

      // Export to Notion if enabled
      if (meeting.enabledTools.includes('notion')) {
        await this.notionService.exportReport(userId, {
          title: transcript.title,
          summary: report.summary,
          salesScore: report.salesScore,
          sentiment: report.sentiment,
          nextSteps: report.nextSteps,
          riskAnalysis: report.riskAnalysis,
          generalAnalysis: report.generalAnalysis,
          emotionAnalysis: report.emotionAnalysis,
        });
      }
    } catch (error) {
      this.logger.error(`Post-report integration error: ${error.message}`);
    }
  }
}
