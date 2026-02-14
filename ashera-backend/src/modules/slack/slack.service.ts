import { Injectable, Logger } from '@nestjs/common';
import { WebClient } from '@slack/web-api';
import { PrismaService } from '../../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { ToolsService } from '../tools/tools.service';
import axios from 'axios';
import { EncryptionUtil } from '../../common/utils/encryption';

export interface SlackMeetingSummary {
  title: string;
  summary: string;
  salesScore: number;
  sentiment: string;
  nextSteps: string[];
  riskAnalysis: string;
}

@Injectable()
export class SlackService {
  private readonly logger = new Logger(SlackService.name);
  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly redirectUri: string;
  private readonly encryptionKey: string;
  private readonly grokApiKey: string;
  private readonly grokApiUrl: string;
  private readonly grokModel: string;
  private readonly defaultChannel: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly toolsService: ToolsService,
    private readonly configService: ConfigService,
  ) {
    this.clientId = this.configService.get<string>('SLACK_CLIENT_ID')!;
    this.clientSecret = this.configService.get<string>('SLACK_CLIENT_SECRET')!;
    this.redirectUri = this.configService.get<string>('SLACK_REDIRECT_URI')!;
    this.encryptionKey = this.configService.get<string>('ENCRYPTION_KEY')!;
    this.grokApiKey = this.configService.get<string>('GROK_API_KEY')!;
    this.grokApiUrl = this.configService.get<string>('GROK_API_URL')!;
    this.grokModel = this.configService.get<string>('GROK_MODEL')!;
    this.defaultChannel = this.configService.get<string>(
      'SLACK_DEFAULT_CHANNEL',
      '#general',
    )!;
  }

  /**
   * Generate OAuth authorization URL
   */
  getAuthorizationUrl(userId: string): string {
    const scopes = [
      'chat:write',
      'im:history',
      'im:read',
      'users:read',
      'app_mentions:read',
      'channels:history',
    ].join(',');

    // Encode userId in state for security
    const state = Buffer.from(JSON.stringify({ userId })).toString('base64');

    return (
      `https://slack.com/oauth/v2/authorize?` +
      `client_id=${this.clientId}&` +
      `scope=${scopes}&` +
      `redirect_uri=${encodeURIComponent(this.redirectUri)}&` +
      `state=${state}`
    );
  }

  /**
   * Handle OAuth callback and exchange code for token
   */
  async handleOAuthCallback(code: string, state: string) {
    try {
      // Decode state to get userId
      const { userId } = JSON.parse(Buffer.from(state, 'base64').toString());

      // Exchange code for access token
      const response = await axios.post(
        'https://slack.com/api/oauth.v2.access',
        null,
        {
          params: {
            client_id: this.clientId,
            client_secret: this.clientSecret,
            code,
            redirect_uri: this.redirectUri,
          },
        },
      );

      if (!response.data.ok) {
        throw new Error(`Slack OAuth error: ${response.data.error}`);
      }

      const { team, access_token, authed_user } = response.data;

      // Encrypt bot token
      const encryptedBotToken = EncryptionUtil.encrypt(
        access_token,
        this.encryptionKey,
      );

      // Save workspace to database
      const workspace = await this.prisma.slackWorkspace.upsert({
        where: { teamId: team.id },
        update: {
          teamName: team.name,
          encryptedBotToken,
          installedBy: userId,
        },
        create: {
          teamId: team.id,
          teamName: team.name,
          encryptedBotToken,
          installedBy: userId,
        },
      });

      // Create user mapping (installer)
      if (authed_user?.id) {
        await this.createUserMapping(
          workspace.id,
          authed_user.id,
          null,
          userId,
        );
      }

      this.logger.log(
        `Slack workspace ${team.name} installed successfully by user ${userId}`,
      );

      return {
        success: true,
        workspaceId: workspace.id,
        teamName: team.name,
      };
    } catch (error) {
      this.logger.error('OAuth callback error:', error);
      throw error;
    }
  }

  /**
   * Create or update Slack user mapping
   */
  async createUserMapping(
    workspaceId: string,
    slackUserId: string,
    slackEmail: string | null,
    ashearaUserId: string,
  ) {
    return this.prisma.slackUserMapping.upsert({
      where: {
        workspaceId_slackUserId: {
          workspaceId,
          slackUserId,
        },
      },
      update: {
        slackEmail,
        ashearaUserId,
      },
      create: {
        workspaceId,
        slackUserId,
        slackEmail,
        ashearaUserId,
      },
    });
  }

  /**
   * Get Slack client for a workspace
   */
  private async getSlackClient(teamId: string): Promise<WebClient> {
    const workspace = await this.prisma.slackWorkspace.findUnique({
      where: { teamId },
    });

    if (!workspace) {
      throw new Error('Workspace not found');
    }

    const botToken = EncryptionUtil.decrypt(
      workspace.encryptedBotToken,
      this.encryptionKey,
    );

    return new WebClient(botToken);
  }

  /**
   * Handle incoming Slack message
   */
  async handleMessage(teamId: string, event: any) {
    try {
      const { user: slackUserId, text, channel } = event;

      // Ignore bot messages
      if (event.bot_id) {
        return;
      }

      // Get workspace
      const workspace = await this.prisma.slackWorkspace.findUnique({
        where: { teamId },
        include: { userMappings: true },
      });

      if (!workspace) {
        this.logger.warn(`Workspace ${teamId} not found`);
        return;
      }

      // Find user mapping
      let userMapping = workspace.userMappings.find(
        (m) => m.slackUserId === slackUserId,
      );

      // If no mapping, try to auto-map by email
      if (!userMapping) {
        const slackClient = await this.getSlackClient(teamId);
        const userInfo = await slackClient.users.info({ user: slackUserId });

        if (userInfo.user?.profile?.email) {
          const ashearaUser = await this.prisma.user.findUnique({
            where: { email: userInfo.user.profile.email },
          });

          if (ashearaUser) {
            userMapping = await this.createUserMapping(
              workspace.id,
              slackUserId,
              userInfo.user.profile.email,
              ashearaUser.id,
            );
            this.logger.log(
              `Auto-mapped Slack user ${slackUserId} to Ashera user ${ashearaUser.id}`,
            );
          }
        }
      }

      if (!userMapping) {
        // Send help message
        const slackClient = await this.getSlackClient(teamId);
        await slackClient.chat.postMessage({
          channel,
          text: '👋 Merhaba! Ashera hesabınızı bağlamak için lütfen Ashera Dashboard → Settings → Integrations sayfasından Slack bağlantısını yapın.',
        });
        return;
      }

      // Generate AI response
      const response = await this.generateResponse(
        userMapping.ashearaUserId,
        text,
      );

      // Send response
      const slackClient = await this.getSlackClient(teamId);
      await slackClient.chat.postMessage({
        channel,
        text: response,
      });

      this.logger.log(`Responded to Slack message from user ${slackUserId}`);
    } catch (error) {
      this.logger.error('Error handling message:', error);
    }
  }

  /**
   * Generate AI response using LLM
   */
  private async generateResponse(
    userId: string,
    userMessage: string,
  ): Promise<string> {
    try {
      // Fetch user's data for context
      const [meetings, reports] = await Promise.all([
        this.prisma.meeting.findMany({
          where: { userId },
          include: { transcript: true },
          orderBy: { createdAt: 'desc' },
          take: 10,
        }),
        this.prisma.report.findMany({
          where: {
            meeting: { userId },
          },
          include: {
            meeting: true,
            transcript: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        }),
      ]);

      // Build context
      const context = this.buildContext(meetings, reports);

      // Call LLM
      const llmResponse = await axios.post(
        `${this.grokApiUrl}/chat/completions`,
        {
          model: this.grokModel,
          messages: [
            {
              role: 'system',
              content: `Sen Ashera AI asistanısın. Kullanıcının toplantıları, raporları ve satış bilgileri hakkında doğal dil ile konuşarak yardımcı oluyorsun.

Türkçe konuş, samimi ve profesyonel ol. Kısa ve net cevaplar ver.

Kullanıcının mevcut verileri:
${context}`,
            },
            {
              role: 'user',
              content: userMessage,
            },
          ],
          temperature: 0.7,
          max_tokens: 500,
        },
        {
          headers: {
            Authorization: `Bearer ${this.grokApiKey}`,
            'Content-Type': 'application/json',
          },
        },
      );

      return (
        llmResponse.data.choices[0]?.message?.content ||
        'Üzgünüm, şu anda bir cevap üretemedim.'
      );
    } catch (error) {
      this.logger.error('Error generating response:', error);
      return 'Üzgünüm, bir hata oluştu. Lütfen daha sonra tekrar deneyin.';
    }
  }

  /**
   * Build context from user data
   */
  private buildContext(meetings: any[], reports: any[]): string {
    const meetingsContext = meetings
      .map(
        (m, i) =>
          `${i + 1}. ${m.title || 'Toplantı'} - ${new Date(m.createdAt).toLocaleDateString('tr-TR')} - Durum: ${m.status}`,
      )
      .join('\n');

    const reportsContext = reports
      .map(
        (r, i) =>
          `${i + 1}. ${r.meeting.title || 'Toplantı'} - Sales Score: ${r.salesScore}/100 - Sentiment: ${r.sentiment} - Next Steps: ${r.nextSteps.length}`,
      )
      .join('\n');

    return `
## Son Toplantılar (${meetings.length}):
${meetingsContext || 'Henüz toplantı yok'}

## Son Raporlar (${reports.length}):
${reportsContext || 'Henüz rapor yok'}
`.trim();
  }

  /**
   * Get workspace info for a user
   */
  async getUserWorkspace(userId: string) {
    const workspace = await this.prisma.slackWorkspace.findFirst({
      where: { installedBy: userId },
    });

    if (!workspace) {
      return null;
    }

    return {
      id: workspace.id,
      teamId: workspace.teamId,
      teamName: workspace.teamName,
      connected: true,
    };
  }

  /**
   * Disconnect workspace
   */
  async disconnectWorkspace(userId: string) {
    const workspace = await this.prisma.slackWorkspace.findFirst({
      where: { installedBy: userId },
    });

    if (workspace) {
      await this.prisma.slackWorkspace.delete({
        where: { id: workspace.id },
      });
    }

    return { success: true };
  }

  // ===== Legacy Methods (for backward compatibility with user tokens) =====

  /**
   * Send meeting summary to Slack channel (legacy method using user token)
   */
  async sendMeetingSummary(userId: string, data: SlackMeetingSummary) {
    const token = await this.toolsService.getApiKey(userId, 'slack');

    if (!token) {
      this.logger.warn('Slack token not configured');
      return { success: false, message: 'Slack token yapılandırılmamış' };
    }

    try {
      const sentimentEmoji =
        data.sentiment === 'Positive'
          ? ':white_check_mark:'
          : data.sentiment === 'Negative'
            ? ':warning:'
            : ':large_blue_circle:';

      const blocks = [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: `Ashera Toplantı Özeti: ${data.title}`,
          },
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Özet:* ${data.summary}`,
          },
        },
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*Satış Skoru:* %${data.salesScore}`,
            },
            {
              type: 'mrkdwn',
              text: `*Duygu Analizi:* ${sentimentEmoji} ${data.sentiment}`,
            },
          ],
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Risk Analizi:*\n${data.riskAnalysis}`,
          },
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Sıradaki Adımlar:*\n${data.nextSteps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`,
          },
        },
        {
          type: 'context',
          elements: [
            {
              type: 'mrkdwn',
              text: ':robot_face: Bu özet Ashera AI tarafından otomatik oluşturulmuştur.',
            },
          ],
        },
      ];

      const response = await axios.post(
        'https://slack.com/api/chat.postMessage',
        {
          channel: this.defaultChannel,
          blocks,
          text: `Ashera Toplantı Özeti: ${data.title}`, // Fallback text
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        },
      );

      if (response.data.ok) {
        return { success: true, messageTs: response.data.ts };
      } else {
        this.logger.error(`Slack API error: ${response.data.error}`);
        return { success: false, error: response.data.error };
      }
    } catch (error) {
      this.logger.error(`Slack send failed: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send a custom message to Slack (legacy method using user token)
   */
  async sendMessage(userId: string, channel: string, text: string) {
    const token = await this.toolsService.getApiKey(userId, 'slack');

    if (!token) {
      return { success: false, message: 'Slack token yapılandırılmamış' };
    }

    try {
      const response = await axios.post(
        'https://slack.com/api/chat.postMessage',
        { channel, text },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        },
      );

      return { success: response.data.ok };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}
