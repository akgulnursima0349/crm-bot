import { Injectable, Logger } from '@nestjs/common';
import { GrokService, GrokMessage } from './grok.service';
import { PromptBuilder } from './prompt-builder.service';
import { PrismaService } from '../../prisma/prisma.service';

export interface LiveBriefResult {
  type: string; // "risk", "opportunity", "tip", "question", "insight"
  severity: string; // "low", "medium", "high"
  title: string;
  message: string;
  sentiment?: number;
  meetingScore?: number;
  keyMoment?: string;
  suggestedAction?: string;
  speakerInsight?: string;
}

export interface ReportResult {
  summary: string;
  salesScore: number;
  riskAnalysis: string;
  sentiment: string;
  nextSteps: string[];
  generalAnalysis?: any;
  emotionAnalysis?: any;
  riskDetails?: any;
  suggestions?: any;
  highlights?: any[];
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    private readonly grokService: GrokService,
    private readonly promptBuilder: PromptBuilder,
    private readonly prisma: PrismaService,
  ) { }

  /**
   * Generate a live brief from transcript chunks - ENHANCED
   */
  async generateLiveBrief(
    transcriptChunks: { speaker: string; content: string; timestamp: string }[],
    enabledTools: string[],
    metadata?: { sector?: string; purpose?: string },
    previousBriefs?: LiveBriefResult[],
  ): Promise<LiveBriefResult | null> {
    try {
      // Use last 8 chunks for richer context (was 3)
      const recentChunks = transcriptChunks.slice(-8);
      const transcriptText = recentChunks
        .map((c) => `[${c.timestamp}] ${c.speaker}: ${c.content}`)
        .join('\n');

      const systemPrompt = this.promptBuilder.buildSystemPrompt({
        enabledTools,
        phase: 'LIVE',
        sector: metadata?.sector,
        purpose: metadata?.purpose,
        transcriptText,
      });

      // Build previous briefs context for continuity
      let previousBriefsText: string | undefined;
      if (previousBriefs && previousBriefs.length > 0) {
        previousBriefsText = previousBriefs
          .slice(-3)
          .map((b) => `[${b.type}] ${b.title || ''}: ${b.message}`)
          .join('\n');
      }

      const liveBriefPrompt = this.promptBuilder.buildLiveBriefPrompt(
        transcriptText,
        enabledTools,
        previousBriefsText,
      );

      const messages: GrokMessage[] = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: liveBriefPrompt },
      ];

      const response = await this.grokService.chatCompletion(messages, {
        temperature: 0.5,
        maxTokens: 1200,
        jsonMode: true,
      });

      const parsed = JSON.parse(response.content);

      return {
        type: parsed.type || 'tip',
        severity: parsed.severity || 'medium',
        title: parsed.title || '',
        message: parsed.message || 'Analiz devam ediyor...',
        sentiment: parsed.sentiment,
        meetingScore: parsed.meetingScore ?? parsed.salesScore,
        keyMoment: parsed.keyMoment,
        suggestedAction: parsed.suggestedAction,
        speakerInsight: parsed.speakerInsight,
      };
    } catch (error) {
      this.logger.error(`Live brief generation error: ${error.message}`);
      return null;
    }
  }

  /**
   * Generate a full post-meeting report - ENHANCED
   */
  async generateReport(
    transcriptText: string,
    enabledTools: string[],
    metadata?: {
      sector?: string;
      purpose?: string;
      previousMeetings?: string;
      crmData?: string;
    },
  ): Promise<ReportResult> {
    try {
      const systemPrompt = this.promptBuilder.buildSystemPrompt({
        enabledTools,
        phase: 'POST',
        sector: metadata?.sector,
        purpose: metadata?.purpose,
        previousMeetings: metadata?.previousMeetings,
        crmData: metadata?.crmData,
        transcriptText,
      });

      // Pass enabledTools and metadata to the report prompt for context-aware output
      const reportPrompt = this.promptBuilder.buildReportPrompt(
        transcriptText,
        enabledTools,
        {
          previousMeetings: metadata?.previousMeetings,
          crmData: metadata?.crmData,
        },
      );

      const messages: GrokMessage[] = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: reportPrompt },
      ];

      const response = await this.grokService.chatCompletion(messages, {
        temperature: 0.3,
        maxTokens: 8192,
        jsonMode: true,
      });

      const parsed = JSON.parse(response.content);

      return {
        summary: parsed.summary || 'Rapor ozeti olusturuluyor...',
        salesScore: Math.min(
          100,
          Math.max(0, parsed.salesScore ?? parsed.meetingScore ?? 50),
        ),
        riskAnalysis: parsed.riskAnalysis || 'Risk analizi mevcut degil.',
        sentiment: parsed.sentiment || 'Neutral',
        nextSteps: parsed.nextSteps || [],
        generalAnalysis: parsed.generalAnalysis,
        emotionAnalysis: parsed.emotionAnalysis,
        riskDetails: parsed.riskDetails,
        suggestions: parsed.suggestions,
        highlights: parsed.highlights,
      };
    } catch (error) {
      this.logger.error(`Report generation error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Chat with Ashera AI bot
   */
  async chat(
    userId: string,
    message: string,
    meetingId?: string,
  ): Promise<string> {
    try {
      let meetingContext: string | undefined;
      let isActiveMeeting = false;
      let recentTranscripts: string | undefined;

      if (meetingId) {
        const meeting = await this.prisma.meeting.findUnique({
          where: { id: meetingId },
          include: {
            transcript: { include: { speakers: true } },
          },
        });

        if (meeting?.transcript) {
          meetingContext = meeting.transcript.speakers
            .map((s) => `[${s.timestamp}] ${s.name}: ${s.content}`)
            .join('\n');
          isActiveMeeting = meeting.status === 'ACTIVE';
        }
      } else {
        const activeMeeting = await this.prisma.meeting.findFirst({
          where: { userId, status: 'ACTIVE' },
          include: {
            transcript: { include: { speakers: true } },
          },
        });

        if (activeMeeting) {
          isActiveMeeting = true;
          meetingId = activeMeeting.id;
          if (activeMeeting.transcript) {
            meetingContext = activeMeeting.transcript.speakers
              .map((s) => `[${s.timestamp}] ${s.name}: ${s.content}`)
              .join('\n');
          }
        }
      }

      const recentMeetings = await this.prisma.meeting.findMany({
        where: { userId },
        include: {
          transcript: {
            select: {
              title: true,
              company: true,
              duration: true,
              fullText: true,
              createdAt: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 3,
      });

      let recentTranscriptsContext = '';
      if (recentMeetings.length > 0) {
        recentTranscripts = recentMeetings
          .filter((m) => m.transcript !== null)
          .map(
            (m) =>
              `- ${m.transcript!.title} (${m.transcript!.duration}) - ${m.transcript!.company}`,
          )
          .join('\n');

        const latestMeeting = recentMeetings.find(
          (m) => m.transcript !== null,
        );
        if (latestMeeting?.transcript?.fullText) {
          recentTranscriptsContext = `\n\n📄 EN SON TOPLANTI TRANSKRİPTİ:\n${latestMeeting.transcript.title}\n${latestMeeting.transcript.fullText.slice(0, 2000)}`;
        }
      }

      const chatPrompt = this.promptBuilder.buildChatPrompt(
        message,
        meetingContext || recentTranscriptsContext,
        isActiveMeeting,
      );

      const systemPrompt = `Sen Ashera AI asistanısın - akıllı toplantı analiz platformu.

YETENEKLER:
- Toplantı transkriptlerini analiz edebilirsin
- Geçmiş toplantılar hakkında bilgi verebilirsin
- Satış skorları, risk analizi ve öneriler sunabilirsin
- Toplantı özetleri oluşturabilirsin
- Katılımcılar ve konuşmalar hakkında detay verebilirsin

MEVCUT BAĞLAM:
${isActiveMeeting ? '🔴 CANLI TOPLANTI DEVAM EDİYOR' : ''}
${meetingContext ? `\n📝 Toplantı Transkripti Mevcut (${meetingContext.split('\n').length} satır)` : ''}
${recentTranscripts ? `\n📊 Son Toplantılar:\n${recentTranscripts}` : '\n📊 Henüz toplantı kaydı yok'}

KURALLAR:
1. Her zaman Türkçe cevap ver
2. Kısa, öz ve profesyonel ol
3. Eğer transkript varsa, ondan alıntı yaparak cevap ver
4. Eğer bilmiyorsan, tahmin etme - "Bu bilgi mevcut değil" de
5. Kullanıcıya yardımcı olmaya odaklan

ÖNEMLİ: Kullanıcı sana "analiz yap", "özet çıkar", "en son toplantı" gibi şeyler sorabilir. Mevcut verileri kullanarak cevap ver.`;

      const messages: GrokMessage[] = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: chatPrompt },
      ];

      const response = await this.grokService.chatCompletion(messages, {
        temperature: 0.7,
        maxTokens: 1024,
      });

      await this.prisma.chatMessage.createMany({
        data: [
          {
            userId,
            meetingId,
            role: 'user',
            text: message,
          },
          {
            userId,
            meetingId,
            role: 'bot',
            text: response.content,
          },
        ],
      });

      return response.content;
    } catch (error) {
      this.logger.error(`Chat error: ${error.message}`);
      return 'Şu anda analiz yapamıyorum. Lütfen tekrar deneyin.';
    }
  }

  /**
   * Generate pre-meeting brief - ENHANCED (works with or without CRM)
   */
  async generatePreMeetingBrief(
    crmData: string,
    previousMeetings: string,
    useCRM: boolean,
    enabledTools?: string[],
  ): Promise<any> {
    try {
      const prompt = this.promptBuilder.buildPreMeetingBriefPrompt(
        crmData,
        previousMeetings,
        useCRM,
        enabledTools,
      );

      const messages: GrokMessage[] = [
        {
          role: 'system',
          content:
            'Sen Ashera AI toplantı hazırlık asistanısın. Geçmiş toplantı verilerini ve CRM bilgilerini analiz ederek kapsamlı ön hazırlık raporları oluşturursun. Her zaman Türkçe cevap ver.',
        },
        { role: 'user', content: prompt },
      ];

      const response = await this.grokService.chatCompletion(messages, {
        temperature: 0.4,
        maxTokens: 3072,
        jsonMode: true,
      });

      return JSON.parse(response.content);
    } catch (error) {
      this.logger.error(`Pre-meeting brief error: ${error.message}`);
      return {
        executiveSummary: 'Ön rapor oluşturulamadı.',
        riskAreas: 'Analiz yapılamadı.',
        opportunities: 'Analiz yapılamadı.',
        history: [],
        confidenceScore: 0,
        recommendations: [],
        talkingPoints: [],
        questionsToAsk: [],
        avoidTopics: [],
      };
    }
  }
}
