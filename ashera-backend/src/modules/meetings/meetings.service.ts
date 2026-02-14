import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { VexaService } from './vexa.service';
import { AiService } from '../ai/ai.service';
import { MeetingGateway } from '../websocket/meeting.gateway';
import { TranscriptsService } from '../transcripts/transcripts.service';
import { ReportsService } from '../reports/reports.service';
import { ToolsService } from '../tools/tools.service';
import { MeetingStatus } from '@prisma/client';

@Injectable()
export class MeetingsService {
  private readonly logger = new Logger(MeetingsService.name);

  // Track active polling intervals per meeting
  private pollingIntervals = new Map<string, NodeJS.Timeout>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly vexaService: VexaService,
    @Inject(forwardRef(() => AiService))
    private readonly aiService: AiService,
    @Inject(forwardRef(() => MeetingGateway))
    private readonly meetingGateway: MeetingGateway,
    @Inject(forwardRef(() => TranscriptsService))
    private readonly transcriptsService: TranscriptsService,
    @Inject(forwardRef(() => ReportsService))
    private readonly reportsService: ReportsService,
    private readonly toolsService: ToolsService,
  ) { }

  /**
   * Start a meeting: send bot to Google Meet URL
   */
  async startMeeting(
    userId: string,
    meetUrl: string,
    options?: { sector?: string; purpose?: string; source?: string },
  ) {
    // Get user's enabled tools
    const enabledTools = await this.toolsService.getEnabledTools(userId);
    const enabledToolIds = enabledTools.map((t) => t.toolId);

    // Create meeting record
    const meeting = await this.prisma.meeting.create({
      data: {
        userId,
        meetUrl,
        status: MeetingStatus.CONNECTING,
        sector: options?.sector,
        purpose: options?.purpose,
        source: options?.source || 'manual',
        enabledTools: enabledToolIds,
        startedAt: new Date(),
      },
    });

    // Notify frontend via WebSocket
    this.meetingGateway.emitToUser(userId, 'meeting-status', {
      meetingId: meeting.id,
      status: 'connecting',
    });

    // Extract native meeting ID for Vexa API transcript lookups
    const nativeMeetingId = this.vexaService.extractMeetingId(meetUrl);

    try {
      // Send bot via Vexa API
      const vexaResult = await this.vexaService.joinMeeting(meetUrl);

      // Update meeting with Vexa bot info - keep CONNECTING until bot actually joins
      // Store nativeMeetingId in vexaSessionId for transcript retrieval
      const updatedMeeting = await this.prisma.meeting.update({
        where: { id: meeting.id },
        data: {
          vexaBotId: vexaResult.botId,
          vexaSessionId: nativeMeetingId,
          status: MeetingStatus.CONNECTING,
        },
      });

      this.logger.log(`Bot request accepted for meeting ${meeting.id}, waiting for bot to join...`);

      // Start live transcript polling - will transition to ACTIVE when first transcript arrives
      this.startLiveTranscriptPolling(meeting.id, userId, nativeMeetingId);

      return updatedMeeting;
    } catch (error) {
      // Update meeting status to failed
      await this.prisma.meeting.update({
        where: { id: meeting.id },
        data: { status: MeetingStatus.FAILED },
      });

      this.meetingGateway.emitToUser(userId, 'meeting-status', {
        meetingId: meeting.id,
        status: 'failed',
        error: error.message,
      });

      throw new BadRequestException(
        `Failed to start meeting: ${error.message}`,
      );
    }
  }

  /**
   * Stop a meeting: leave and process transcript
   */
  async stopMeeting(userId: string, meetingId: string) {
    const meeting = await this.prisma.meeting.findFirst({
      where: { id: meetingId, userId },
    });

    if (!meeting) {
      throw new NotFoundException('Meeting not found');
    }

    // Stop polling
    this.stopLiveTranscriptPolling(meetingId);

    // Always resolve native meeting ID from URL (vexaSessionId may be null if bot still connecting)
    const nativeMeetingId =
      meeting.vexaSessionId ||
      this.vexaService.extractMeetingId(meeting.meetUrl);

    this.logger.log(`Stopping meeting ${meetingId} (nativeMeetingId: ${nativeMeetingId})`);

    // 1. Fetch transcript BEFORE stopping the bot (stopping deletes it on Vexa side)
    let transcriptChunks: any[] = [];
    try {
      transcriptChunks = await this.vexaService.getTranscript(nativeMeetingId);
      this.logger.log(`Fetched ${transcriptChunks.length} transcript chunks before stopping`);
    } catch (error) {
      this.logger.error(`Failed to fetch final transcript: ${error.message}`);
    }

    // 2. Stop bot / Leave meeting - always attempt with nativeMeetingId
    try {
      await this.vexaService.leaveMeeting(nativeMeetingId);
      this.logger.log(`Bot leave request sent for ${nativeMeetingId}`);
    } catch (error) {
      this.logger.warn(`Failed to leave meeting gracefully: ${error.message}`);
    }

    // 3. Update meeting status in DB
    const updatedMeeting = await this.prisma.meeting.update({
      where: { id: meetingId },
      data: {
        status: MeetingStatus.ENDED,
        endedAt: new Date(),
      },
    });

    // 4. Notify frontend
    this.meetingGateway.emitToUser(userId, 'meeting-status', {
      meetingId,
      status: 'ended',
    });

    // 5. Process saved transcript and generate report (fire-and-forget, don't block stop response)
    if (transcriptChunks.length > 0) {
      this.processPostMeetingWithTranscript(meeting, userId, transcriptChunks).catch(
        (error) => this.logger.error(`Post-meeting processing failed: ${error.message}`),
      );
    }

    return updatedMeeting;
  }

  /**
   * Process post-meeting with already fetched transcript
   */
  private async processPostMeetingWithTranscript(
    meeting: any,
    userId: string,
    transcriptChunks: any[],
  ) {
    try {
      // Save transcript
      const transcript = await this.transcriptsService.createFromChunks(
        meeting.id,
        meeting.meetUrl,
        transcriptChunks,
      );

      // Notify frontend: transcript ready
      this.meetingGateway.emitToUser(userId, 'transcript-ready', {
        meetingId: meeting.id,
        transcriptId: transcript.id,
      });

      // Generate AI report if reports tool is enabled
      if (meeting.enabledTools.includes('reports')) {
        const report = await this.reportsService.generateReport(
          meeting.id,
          transcript.id,
          userId,
        );

        // Notify frontend: report ready
        this.meetingGateway.emitToUser(userId, 'report-ready', {
          meetingId: meeting.id,
          reportId: report.id,
        });
      }

      // Handle integrations
      await this.handlePostMeetingIntegrations(meeting, transcript);
    } catch (error) {
      this.logger.error(
        `Post-meeting processing failed: ${error.message}`,
      );
    }
  }

  /**
   * Get meeting status
   * Only returns manually-started meetings (not calendar auto-joins)
   */
  async getMeetingStatus(userId: string, meetingId?: string) {
    if (meetingId) {
      return this.prisma.meeting.findFirst({
        where: { id: meetingId, userId },
      });
    }

    // Get most recent active MANUAL meeting (exclude calendar auto-joins)
    const activeMeeting = await this.prisma.meeting.findFirst({
      where: {
        userId,
        source: 'manual', // Only manual meetings
        status: { in: [MeetingStatus.CONNECTING, MeetingStatus.ACTIVE] },
      },
      orderBy: { createdAt: 'desc' },
    });

    return activeMeeting || { status: 'idle' };
  }

  /**
   * List all meetings for a user
   */
  async listMeetings(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [meetings, total] = await Promise.all([
      this.prisma.meeting.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          transcript: { select: { id: true, title: true } },
          report: { select: { id: true, salesScore: true, sentiment: true } },
        },
      }),
      this.prisma.meeting.count({ where: { userId } }),
    ]);

    return { meetings, total, page, limit };
  }

  /**
   * Process post-meeting: fetch transcript, generate report
   */
  private async processPostMeeting(
    meetingId: string,
    userId: string,
    nativeMeetingId: string,
  ) {
    try {
      this.logger.log(`Processing post-meeting for ${meetingId}`);

      // Fetch full transcript from Vexa using native meeting ID
      const transcriptChunks = await this.vexaService.getTranscript(nativeMeetingId);

      const meeting = await this.prisma.meeting.findUnique({
        where: { id: meetingId },
      });

      if (!meeting) return;

      // Save transcript
      const transcript = await this.transcriptsService.createFromChunks(
        meetingId,
        meeting.meetUrl,
        transcriptChunks,
      );

      // Notify frontend: transcript ready
      this.meetingGateway.emitToUser(userId, 'transcript-ready', {
        meetingId,
        transcriptId: transcript.id,
      });

      // Generate AI report if reports tool is enabled
      if (meeting.enabledTools.includes('reports')) {
        const report = await this.reportsService.generateReport(
          meetingId,
          transcript.id,
          userId,
        );

        // Notify frontend: report ready
        this.meetingGateway.emitToUser(userId, 'report-ready', {
          meetingId,
          reportId: report.id,
        });
      }

      // Handle integrations
      await this.handlePostMeetingIntegrations(meeting, transcript);
    } catch (error) {
      this.logger.error(
        `Post-meeting processing failed: ${error.message}`,
      );
    }
  }

  /**
   * Start live transcript polling for real-time analysis
   */
  private startLiveTranscriptPolling(
    meetingId: string,
    userId: string,
    nativeMeetingId: string,
  ) {
    // Poll every 5 seconds for new transcript chunks (faster live briefs)
    const interval = setInterval(async () => {
      try {
        const meeting = await this.prisma.meeting.findUnique({
          where: { id: meetingId },
        });

        if (!meeting || (meeting.status !== MeetingStatus.ACTIVE && meeting.status !== MeetingStatus.CONNECTING)) {
          this.stopLiveTranscriptPolling(meetingId);
          return;
        }

        // Get latest transcript chunks using native meeting ID
        const chunks = await this.vexaService.getTranscript(nativeMeetingId);

        if (chunks.length > 0) {
          // Transition from CONNECTING to ACTIVE on first transcript chunk
          if (meeting.status === MeetingStatus.CONNECTING) {
            await this.prisma.meeting.update({
              where: { id: meetingId },
              data: { status: MeetingStatus.ACTIVE },
            });
            this.logger.log(`Meeting ${meetingId} is now ACTIVE (first transcript received)`);
            this.meetingGateway.emitToUser(userId, 'meeting-status', {
              meetingId,
              status: 'active',
            });
          }

          // Send transcript update to frontend (Always, for captions)
          this.meetingGateway.emitToUser(userId, 'transcript-update', {
            meetingId,
            chunks: chunks.slice(-3), // Last 3 chunks
          });

          // Generate live brief from AI (Only if enabled)
          if (meeting.enabledTools.includes('live-brief')) {
            // Fetch previous briefs for context continuity
            const previousBriefs = await this.prisma.liveBrief.findMany({
              where: { meetingId },
              orderBy: { createdAt: 'desc' },
              take: 3,
            });

            const previousBriefsForAI = previousBriefs.reverse().map((b) => ({
              type: b.type,
              severity: b.severity,
              title: '',
              message: b.message,
            }));

            const liveBrief = await this.aiService.generateLiveBrief(
              chunks,
              meeting.enabledTools,
              {
                sector: meeting.sector ?? undefined,
                purpose: meeting.purpose ?? undefined,
              },
              previousBriefsForAI,
            );

            if (liveBrief) {
              // Save live brief
              await this.prisma.liveBrief.create({
                data: {
                  meetingId,
                  type: liveBrief.type,
                  severity: liveBrief.severity,
                  message: liveBrief.message,
                },
              });

              // Send full enriched brief to frontend via WebSocket
              this.meetingGateway.emitToUser(userId, 'live-brief', liveBrief);
            }
          }
        }
      } catch (error) {
        this.logger.error(`Live transcript polling error: ${error.message}`);
      }
    }, 5000); // 5 seconds for faster live brief updates

    this.pollingIntervals.set(meetingId, interval);
  }

  private stopLiveTranscriptPolling(meetingId: string) {
    const interval = this.pollingIntervals.get(meetingId);
    if (interval) {
      clearInterval(interval);
      this.pollingIntervals.delete(meetingId);
    }
  }

  /**
   * Handle post-meeting integrations (Slack, Jira, Notion)
   */
  private async handlePostMeetingIntegrations(meeting: any, _transcript: any) {
    // These will be handled by their respective modules
    // The modules listen for events or are called directly
    this.logger.log(
      `Post-meeting integrations for meeting ${meeting.id}: ${meeting.enabledTools.join(', ')}`,
    );
  }
}
