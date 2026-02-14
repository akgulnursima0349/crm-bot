import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import axios from 'axios';

@Injectable()
export class MeetingBotService {
  private readonly logger = new Logger(MeetingBotService.name);
  private readonly vexaApiKey: string;
  private readonly vexaApiUrl: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    this.vexaApiKey = this.configService.get<string>('VEXA_API_KEY')!;
    this.vexaApiUrl = this.configService.get<string>('VEXA_API_URL')!;
  }

  /**
   * Send bot to join a meeting
   */
  async joinMeeting(
    meetUrl: string,
    userId: string,
    eventId: string,
    eventTitle: string,
  ) {
    try {
      this.logger.log(
        `🤖 Sending bot to meeting: ${eventTitle} (${meetUrl}) for user ${userId}`,
      );

      // Generate a mock bot ID for testing
      const botId = `bot_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

      // For development/testing: Mock the bot joining
      // TODO: Replace with real Vexa API call when ready
      const isDevelopment = process.env.NODE_ENV === 'development';

      if (isDevelopment) {
        this.logger.log(
          `🧪 [DEV MODE] Simulating bot join - In production, this would call Vexa API`,
        );
        this.logger.log(`📍 Meeting URL: ${meetUrl}`);
        this.logger.log(`📋 Event: ${eventTitle}`);
        this.logger.log(`🆔 Bot ID: ${botId}`);
      } else {
        // Production: Call Vexa API
        await axios.post(
          `${this.vexaApiUrl}/bot/join`,
          {
            meeting_url: meetUrl,
            bot_name: 'Ashera AI',
            metadata: {
              userId,
              eventId,
              eventTitle,
            },
          },
          {
            headers: {
              Authorization: `Bearer ${this.vexaApiKey}`,
              'Content-Type': 'application/json',
            },
          },
        );
      }

      // Save bot session to DB
      await this.prisma.botSession.create({
        data: {
          botId,
          eventId,
          userId,
          meetUrl,
          status: 'joining',
        },
      });

      this.logger.log(`✅ Bot successfully sent to meeting. Bot ID: ${botId}`);

      return {
        success: true,
        botId,
        message: 'Bot başarıyla toplantıya katılıyor',
      };
    } catch (error) {
      this.logger.error(`❌ Failed to send bot to meeting: ${error.message}`);
      if (error.response?.data) {
        this.logger.error(
          `Vexa API Error: ${JSON.stringify(error.response.data)}`,
        );
      }
      throw error;
    }
  }

  /**
   * Get bot session status
   */
  async getBotStatus(eventId: string) {
    const session = await this.prisma.botSession.findFirst({
      where: { eventId },
      orderBy: { createdAt: 'desc' },
    });

    if (!session) {
      return { status: 'not_started', botId: null };
    }

    try {
      const response = await axios.get(
        `${this.vexaApiUrl}/bot/${session.botId}`,
        {
          headers: {
            Authorization: `Bearer ${this.vexaApiKey}`,
          },
        },
      );

      const status = response.data.status || 'unknown';

      // Update DB status
      await this.prisma.botSession.update({
        where: { id: session.id },
        data: { status },
      });

      return {
        status,
        botId: session.botId,
        transcriptReady: status === 'completed',
      };
    } catch (error) {
      this.logger.error(`Failed to get bot status: ${error.message}`);
      return { status: 'error', botId: session.botId };
    }
  }

  /**
   * Fetch transcript after meeting ends
   */
  async fetchTranscript(botId: string) {
    try {
      const response = await axios.get(
        `${this.vexaApiUrl}/bot/${botId}/transcript`,
        {
          headers: {
            Authorization: `Bearer ${this.vexaApiKey}`,
          },
        },
      );

      return response.data;
    } catch (error) {
      this.logger.error(`Failed to fetch transcript: ${error.message}`);
      throw error;
    }
  }
}
