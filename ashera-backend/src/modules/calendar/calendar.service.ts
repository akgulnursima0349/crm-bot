import { Injectable, Logger, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ToolsService } from '../tools/tools.service';
import { MeetingsService } from '../meetings/meetings.service';
import { AiService } from '../ai/ai.service';
import axios from 'axios';
import { PreBriefResponse } from './dto/pre-brief.dto';

@Injectable()
export class CalendarService {
  private readonly logger = new Logger(CalendarService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly toolsService: ToolsService,
    private readonly meetingsService: MeetingsService,
    @Inject(forwardRef(() => AiService))
    private readonly aiService: AiService,
  ) {}

  /**
   * Refresh Google access token using refresh token
   */
  private async refreshGoogleToken(userId: string): Promise<string | null> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { googleRefreshToken: true },
    });

    if (!user?.googleRefreshToken) {
      this.logger.warn(`No refresh token found for user ${userId}`);
      return null;
    }

    try {
      const response = await axios.post(
        'https://oauth2.googleapis.com/token',
        {
          client_id: process.env.GOOGLE_CLIENT_ID,
          client_secret: process.env.GOOGLE_CLIENT_SECRET,
          refresh_token: user.googleRefreshToken,
          grant_type: 'refresh_token',
        },
      );

      const newAccessToken = response.data.access_token;

      // Update user's access token in DB
      await this.prisma.user.update({
        where: { id: userId },
        data: { googleAccessToken: newAccessToken },
      });

      this.logger.log(`✅ Successfully refreshed access token for user ${userId}`);
      return newAccessToken;
    } catch (error) {
      this.logger.error(`❌ Failed to refresh token: ${error.message}`);
      return null;
    }
  }

  /**
   * Fetch events from Google Calendar API and sync to DB
   */
  async syncCalendarEvents(userId: string) {
    // Get user's Google access token (from OAuth login)
    let user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        googleAccessToken: true,
        googleRefreshToken: true,
        email: true,
      },
    });

    let accessToken = user?.googleAccessToken;

    if (!accessToken) {
      this.logger.warn(
        `User ${user?.email} not logged in with Google - Calendar sync skipped. Use "Sign in with Google" button.`,
      );
      return this.getLocalEvents(userId);
    }

    this.logger.log(
      `📅 Syncing calendar for user ${user?.email}...`,
    );

    try {
      const now = new Date().toISOString();
      const oneWeekLater = new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000,
      ).toISOString();

      let response: any;
      try {
        response = await axios.get(
          'https://www.googleapis.com/calendar/v3/calendars/primary/events',
          {
            params: {
              timeMin: now,
              timeMax: oneWeekLater,
              singleEvents: true,
              orderBy: 'startTime',
              maxResults: 20,
            },
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        );
      } catch (error) {
        // If 401 error, try refreshing the token
        if (error.response?.status === 401) {
          this.logger.log('🔄 Access token expired, refreshing...');
          const newAccessToken = await this.refreshGoogleToken(userId);

          if (!newAccessToken) {
            this.logger.error('❌ Failed to refresh token. Please login again with Google.');
            return this.getLocalEvents(userId);
          }

          accessToken = newAccessToken;

          // Retry with new token
          response = await axios.get(
            'https://www.googleapis.com/calendar/v3/calendars/primary/events',
            {
              params: {
                timeMin: now,
                timeMax: oneWeekLater,
                singleEvents: true,
                orderBy: 'startTime',
                maxResults: 20,
              },
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            },
          );
        } else {
          throw error;
        }
      }

      const events = response.data.items || [];
      this.logger.log(`✅ Found ${events.length} events from Google Calendar`);

      // Sync events to DB
      for (const event of events) {
        const startDate = event.start?.dateTime || event.start?.date;
        const endDate = event.end?.dateTime || event.end?.date;
        const attendees = (event.attendees || []).map(
          (a: any) => a.displayName || a.email,
        );
        const meetUrl =
          event.hangoutLink ||
          event.conferenceData?.entryPoints?.[0]?.uri ||
          '';

        await this.prisma.calendarEvent.upsert({
          where: {
            id: event.id,
          },
          update: {
            title: event.summary || 'Untitled',
            description: event.description || '',
            date: this.extractLocalDate(startDate),
            time: this.formatTimeRange(startDate, endDate),
            attendees,
            meetUrl,
          },
          create: {
            id: event.id,
            userId,
            externalId: event.id,
            title: event.summary || 'Untitled',
            description: event.description || '',
            date: this.extractLocalDate(startDate),
            time: this.formatTimeRange(startDate, endDate),
            attendees,
            meetUrl,
          },
        });
      }

      return this.getLocalEvents(userId);
    } catch (error) {
      this.logger.error(
        `❌ Calendar sync failed: ${error.message}`,
      );
      if (error.response?.data) {
        this.logger.error(
          `Google API Error Details: ${JSON.stringify(error.response.data)}`,
        );
      }
      return this.getLocalEvents(userId);
    }
  }

  /**
   * Get locally stored calendar events
   */
  async getLocalEvents(userId: string) {
    const events = await this.prisma.calendarEvent.findMany({
      where: { userId },
      orderBy: { date: 'asc' },
    });

    return events.map((e) => ({
      id: e.id,
      title: e.title,
      time: e.time,
      date: e.date,
      attendees: e.attendees,
      description: e.description,
      subscribed: e.subscribed,
      meetUrl: e.meetUrl,
    }));
  }

  /**
   * Subscribe to an event (Ashera bot will join)
   */
  async subscribeToEvent(userId: string, eventId: string) {
    const event = await this.prisma.calendarEvent.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      throw new Error('Event not found');
    }

    // Update subscription status
    await this.prisma.calendarEvent.update({
      where: { id: eventId },
      data: { subscribed: true },
    });

    // Check if meeting is starting soon (within 10 minutes) or already started
    const eventDateTime = this.parseEventDateTime(event.date, event.time);
    const now = new Date();
    const timeDiff = eventDateTime.getTime() - now.getTime();
    const minutesUntilMeeting = timeDiff / (1000 * 60);

    this.logger.log(
      `📅 Subscribed to event "${event.title}" (${minutesUntilMeeting.toFixed(1)} minutes until meeting)`,
    );

    // If meeting is within 10 minutes or already started, send bot immediately
    // Otherwise, the scheduler will handle it automatically
    if (minutesUntilMeeting <= 10 && event.meetUrl) {
      this.logger.log(
        `⚡ Meeting starting soon! Sending bot immediately to: ${event.title}`,
      );

      try {
        await this.meetingsService.startMeeting(userId, event.meetUrl);
        this.logger.log(`✅ Bot successfully joined: ${event.title}`);
      } catch (error) {
        this.logger.error(`❌ Failed to send bot immediately: ${error.message}`);
        // Don't throw - subscription should still succeed
      }
    } else {
      this.logger.log(
        `⏰ Meeting scheduled for ${eventDateTime.toISOString()}. Bot will join automatically at meeting time.`,
      );
    }

    return event;
  }

  /**
   * Parse event date and time into Date object
   * Input times are in Turkey timezone (UTC+3)
   */
  private parseEventDateTime(date: string, time: string): Date {
    // date format: "2026-02-14"
    // time format: "22:10" or "22:10 - 23:10"
    const timeStart = time.split(' - ')[0].trim();

    // Parse as Turkey time (UTC+3) by using ISO string with timezone offset
    const dateTimeStr = `${date}T${timeStart}:00+03:00`;

    return new Date(dateTimeStr);
  }

  /**
   * Unsubscribe from an event
   */
  async unsubscribeFromEvent(userId: string, eventId: string) {
    return this.prisma.calendarEvent.update({
      where: { id: eventId },
      data: { subscribed: false },
    });
  }

  /**
   * Extract date portion from ISO datetime string
   * Preserves the original date without timezone conversion
   */
  private extractLocalDate(dateTimeStr: string): string {
    if (!dateTimeStr) return '';

    // If it's already just a date (YYYY-MM-DD), return as-is
    if (dateTimeStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
      return dateTimeStr;
    }

    // Extract YYYY-MM-DD from ISO datetime string (e.g., "2026-02-15T00:05:00+03:00")
    // This preserves the date as it appears in the original timezone
    const match = dateTimeStr.match(/^(\d{4}-\d{2}-\d{2})/);
    return match ? match[1] : '';
  }

  private formatTimeRange(start?: string, end?: string): string {
    if (!start) return '';

    const startTime = new Date(start).toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const endTime = end
      ? new Date(end).toLocaleTimeString('tr-TR', {
          hour: '2-digit',
          minute: '2-digit',
        })
      : '';

    return endTime ? `${startTime} - ${endTime}` : startTime;
  }

  /**
   * Generate pre-meeting brief for a calendar event
   */
  async generatePreBrief(
    userId: string,
    eventId: string,
  ): Promise<PreBriefResponse> {
    // Get the calendar event
    const event = await this.prisma.calendarEvent.findFirst({
      where: { id: eventId, userId },
    });

    if (!event || event.attendees.length === 0) {
      return {
        available: false,
        message:
          'Bu toplantı için katılımcı bilgisi bulunamadı veya ilk toplantı.',
      };
    }

    // Check if CRM is enabled
    const enabledTools = await this.toolsService.getEnabledTools(userId);
    const crmEnabled = enabledTools.some((t) => t.toolId === 'crm');
    const attendeeEmails = event.attendees.filter((a) => a.includes('@'));

    let attendeeInfo: any[] = [];

    // If CRM is enabled, try to get attendee info
    if (crmEnabled && attendeeEmails.length > 0) {
      try {
        const contacts = await this.prisma.cRMContact.findMany({
          where: {
            userId,
            email: { in: attendeeEmails },
          },
        });

        attendeeInfo = contacts.map((c) => ({
          name: c.name,
          email: c.email || '',
          company: c.company,
          title: c.title,
          lastInteraction: c.updatedAt.toISOString(),
        }));
      } catch (error) {
        this.logger.warn(`Failed to fetch CRM contacts: ${error.message}`);
      }
    }

    // Find past meetings with these attendees
    // Get all past meetings with transcripts and speakers
    const allPastMeetings = await this.prisma.meeting.findMany({
      where: {
        userId,
        status: 'ENDED',
        endedAt: { not: null },
      },
      include: {
        report: {
          select: {
            summary: true,
            salesScore: true,
            sentiment: true,
            nextSteps: true,
          },
        },
        transcript: {
          include: {
            speakers: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: { endedAt: 'desc' },
      take: 20, // Get more meetings to filter
    });

    // Filter meetings that have speakers matching the event attendees
    // Extract attendee names from emails (before @) and from CRM
    const attendeeNames = [
      ...attendeeEmails.map((email) => email.split('@')[0].toLowerCase()),
      ...attendeeInfo.map((a) => a.name.toLowerCase()),
      ...event.attendees.map((a) => a.toLowerCase()),
    ];

    const pastMeetings = allPastMeetings.filter((m) => {
      if (!m.transcript?.speakers || m.transcript.speakers.length === 0) {
        return false; // Skip meetings without transcript speakers
      }

      // Check if any speaker name matches attendees
      const speakerNames = m.transcript.speakers.map((s) =>
        s.name.toLowerCase(),
      );
      return speakerNames.some(
        (speaker) =>
          attendeeNames.some((attendee) => speaker.includes(attendee)) ||
          attendeeNames.some((attendee) => attendee.includes(speaker)),
      );
    });

    const relevantPastMeetings = pastMeetings.slice(0, 5).map((m) => ({
      date: m.endedAt?.toISOString() || m.createdAt.toISOString(),
      summary: m.report?.summary || 'Rapor mevcut değil',
      sentiment: m.report?.sentiment || 'Bilinmiyor',
      salesScore: m.report?.salesScore || 0,
    }));

    // If no past data, return early message
    if (relevantPastMeetings.length === 0 && attendeeInfo.length === 0) {
      return {
        available: false,
        message: 'Bu kişiyle ilk toplantı - Henüz ön rapor mevcut değil.',
      };
    }

    // Generate AI pre-brief
    const prompt = `Sen bir toplantı asistanısın. Aşağıdaki bilgilere dayanarak toplantı öncesi kısa bir brifing hazırla.

Toplantı Başlığı: ${event.title}
Katılımcılar: ${event.attendees.join(', ')}

${attendeeInfo.length > 0 ? `CRM Bilgileri:\n${attendeeInfo.map((a) => `- ${a.name} (${a.company || 'Şirket bilgisi yok'}) - ${a.title || 'Pozisyon bilgisi yok'}`).join('\n')}` : ''}

${relevantPastMeetings.length > 0 ? `Geçmiş Toplantılar:\n${relevantPastMeetings.map((m, i) => `${i + 1}. ${new Date(m.date).toLocaleDateString('tr-TR')} - ${m.summary.substring(0, 150)}... (Sentiment: ${m.sentiment}, Skor: ${m.salesScore}/100)`).join('\n\n')}` : 'Daha önce toplantı kaydı yok.'}

Lütfen şunları içeren bir ön rapor hazırla:
1. Anahtar İçgörüler (3-5 madde)
2. Toplantı için Öneriler (3-5 madde)

JSON formatında döndür:
{
  "keyInsights": ["...", "..."],
  "recommendations": ["...", "..."]
}`;

    try {
      const aiResponse = await this.aiService.chat(userId, prompt);
      const parsed = JSON.parse(aiResponse);

      return {
        available: true,
        brief: {
          attendees: attendeeInfo,
          pastMeetings: relevantPastMeetings,
          keyInsights: parsed.keyInsights || [],
          recommendations: parsed.recommendations || [],
          generatedAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      this.logger.error(`Failed to generate pre-brief: ${error.message}`);
      return {
        available: false,
        message: 'Ön rapor oluşturulurken bir hata oluştu.',
      };
    }
  }
}
