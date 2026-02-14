import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

export interface VexaBotResponse {
  botId: string;
  sessionId: string;
  status: string;
}

export interface VexaTranscriptChunk {
  speaker: string;
  content: string;
  timestamp: string;
  confidence: number;
}

@Injectable()
export class VexaService {
  private readonly logger = new Logger(VexaService.name);
  private readonly client: AxiosInstance;
  private readonly apiKey: string;

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get<string>('VEXA_API_KEY', '');
    const baseURL = this.configService.get<string>(
      'VEXA_API_URL',
      'https://api.cloud.vexa.ai',
    );

    this.client = axios.create({
      baseURL,
      headers: {
        'X-API-Key': this.apiKey,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });
  }

  /**
   * Extract native meeting ID from a Google Meet URL
   * e.g. "https://meet.google.com/zza-euiu-cys" → "zza-euiu-cys"
   */
  extractMeetingId(meetUrl: string): string {
    try {
      const url = new URL(meetUrl);
      // The path is like "/zza-euiu-cys" or "/lookup/zza-euiu-cys"
      const pathParts = url.pathname.split('/').filter(Boolean);
      // The meeting code is the last path segment
      return pathParts[pathParts.length - 1];
    } catch {
      // If it's already just the meeting code (e.g. "zza-euiu-cys")
      return meetUrl.replace(/^\/+/, '');
    }
  }

  /**
   * Send bot to a Google Meet meeting
   */
  async joinMeeting(meetUrl: string, botName = 'Ashera Bot'): Promise<VexaBotResponse> {
    const nativeMeetingId = this.extractMeetingId(meetUrl);

    try {
      this.logger.log(`Joining meeting: ${meetUrl} (native_meeting_id: ${nativeMeetingId})`);

      const response = await this.client.post('/bots', {
        platform: 'google_meet',
        native_meeting_id: nativeMeetingId,
        bot_name: botName,
        language: 'tr', // Turkish language
      });

      this.logger.log(`Vexa join response: ${JSON.stringify(response.data)}`);

      return {
        botId: String(response.data.bot_id || response.data.id || nativeMeetingId),
        sessionId: String(response.data.session_id || response.data.id || nativeMeetingId),
        status: response.data.status || 'joining',
      };
    } catch (error) {
      const status = error.response?.status;
      const responseData = error.response?.data;

      this.logger.error(
        `Failed to join meeting: ${error.message} | Status: ${status} | Response: ${JSON.stringify(responseData)}`,
      );

      // 409 = bot already in this meeting - treat as success
      if (status === 409) {
        this.logger.warn(`Bot already in meeting ${nativeMeetingId}, treating as success`);
        const existingBotId = responseData?.bot_id || responseData?.id;
        return {
          botId: String(existingBotId || nativeMeetingId),
          sessionId: nativeMeetingId,
          status: 'active',
        };
      }

      // Return a fallback for development when Vexa API is not configured
      if (!this.apiKey) {
        this.logger.warn('Vexa API key not configured, using simulated mode');
        return {
          botId: `sim_bot_${Date.now()}`,
          sessionId: `sim_session_${Date.now()}`,
          status: 'joining',
        };
      }
      throw error;
    }
  }

  /**
   * Get bot status
   */
  async getBotStatus(botId: string): Promise<{ status: string }> {
    try {
      const response = await this.client.get(`/bots/${botId}`);
      return { status: response.data.status };
    } catch (error) {
      this.logger.error(`Failed to get bot status: ${error.message}`);
      if (!this.apiKey || botId.startsWith('sim_')) {
        return { status: 'active' };
      }
      throw error;
    }
  }

  /**
   * Stop bot / leave meeting
   */
  async leaveMeeting(nativeMeetingId: string, platform = 'google_meet'): Promise<void> {
    try {
      this.logger.log(`Leaving meeting: ${nativeMeetingId} (${platform})`);
      // API expects: DELETE /bots/{platform}/{native_meeting_id}
      await this.client.delete(`/bots/${platform}/${nativeMeetingId}`);
      this.logger.log(`Bot removed successfully from ${nativeMeetingId}`);
    } catch (error) {
      const status = error.response?.status;
      this.logger.warn(
        `Failed to leave meeting: ${error.message} | Status: ${status} | Response: ${JSON.stringify(error.response?.data)}`,
      );
      if (!this.apiKey || nativeMeetingId.startsWith('sim_')) {
        return;
      }
      // 404 = bot already gone, that's fine
      if (status === 404) {
        this.logger.log(`Bot ${nativeMeetingId} already removed (404)`);
        return;
      }
      // Don't throw - best effort to leave
    }
  }

  /**
   * Get full transcript from a completed session
   * Uses: GET /transcripts/google_meet/{meeting_id}
   */
  async getTranscript(meetingId: string): Promise<VexaTranscriptChunk[]> {
    try {
      const response = await this.client.get(
        `/transcripts/google_meet/${meetingId}`,
      );

      const data = response.data;
      this.logger.log(`Raw transcript response for ${meetingId}: ${JSON.stringify(data)}`);

      // Handle various response formats
      // Check for:
      // 1. Array directly
      // 2. data.transcript (common)
      // 3. data.results (common)
      // 4. data.data (common wrapper)
      // 5. data.segments (Vexa specific?)
      // 6. data.messages
      // 7. data.captions
      const transcriptItems = Array.isArray(data)
        ? data
        : data.transcript ||
        data.results ||
        data.data ||
        data.segments ||
        data.messages ||
        data.captions ||
        [];

      this.logger.log(`Parsed ${transcriptItems.length} transcript items`);

      return transcriptItems.map((chunk: any) => ({
        speaker: chunk.speaker || chunk.speaker_name || chunk.participant || chunk.name || chunk.user_name || 'Unknown',
        content: chunk.text || chunk.content || chunk.transcript || chunk.message || '',
        timestamp: chunk.timestamp || chunk.start_time || chunk.time || chunk.start || '00:00',
        confidence: chunk.confidence || 1.0,
      }));
    } catch (error) {
      const status = error.response?.status;
      this.logger.error(
        `Failed to get transcript for ${meetingId}: ${error.message} | Status: ${status} | Response: ${JSON.stringify(error.response?.data)}`,
      );
      if (!this.apiKey || meetingId.startsWith('sim_')) {
        return this.getSimulatedTranscript();
      }
      // If transcript not yet available (404), return empty instead of throwing
      if (status === 404) {
        this.logger.warn(`Transcript not yet available for ${meetingId}`);
        return [];
      }
      throw error;
    }
  }

  private getSimulatedTranscript(): VexaTranscriptChunk[] {
    return [
      {
        speaker: 'John Doe',
        content:
          'Merhaba, bugün Ashera platformunun yeni özelliklerini inceleyeceğiz.',
        timestamp: '00:00',
        confidence: 0.95,
      },
      {
        speaker: 'Sarah Smith',
        content: 'Harika, özellikle CRM entegrasyonu tarafını merak ediyoruz.',
        timestamp: '02:15',
        confidence: 0.92,
      },
      {
        speaker: 'John Doe',
        content:
          'Kesinlikle, Salesforce ve HubSpot ile tam uyumlu çalışıyor. Entegrasyon süreci oldukça hızlı.',
        timestamp: '03:45',
        confidence: 0.97,
      },
      {
        speaker: 'Sarah Smith',
        content:
          'Peki ya fiyatlandırma? Bütçemizi biraz zorluyor olabilir. Rakiplerinizle karşılaştırdığımızda nasıl konumlanıyorsunuz?',
        timestamp: '15:20',
        confidence: 0.91,
      },
      {
        speaker: 'John Doe',
        content:
          'Kurumsal paketimizde esnek ödeme planlarımız mevcut. ROI açısından baktığınızda yatırımın kendini 3 ayda amorti ettiğini görüyoruz.',
        timestamp: '16:40',
        confidence: 0.94,
      },
      {
        speaker: 'Sarah Smith',
        content:
          'Entegrasyon süreleri hakkında bilgi alabilir miyim? Ekibimiz hızlı geçiş yapmak istiyor.',
        timestamp: '22:00',
        confidence: 0.93,
      },
      {
        speaker: 'John Doe',
        content:
          'Standart entegrasyonumuz 1-2 iş günü sürüyor. Dedicated destek ekibimiz tüm süreç boyunca yanınızda.',
        timestamp: '23:30',
        confidence: 0.96,
      },
    ];
  }
}
