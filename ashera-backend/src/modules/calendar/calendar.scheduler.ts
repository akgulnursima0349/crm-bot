import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';
import { MeetingsService } from '../meetings/meetings.service';

@Injectable()
export class CalendarScheduler {
  private readonly logger = new Logger(CalendarScheduler.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly meetingsService: MeetingsService,
  ) {}

  /**
   * Check for upcoming subscribed calendar events every minute
   * Send bot to meetings that are starting within 5 minutes
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async checkUpcomingMeetings() {
    this.logger.log('🔍 Checking calendar for upcoming meetings...');

    try {
      const now = new Date();
      const fiveMinutesLater = new Date(now.getTime() + 5 * 60 * 1000);

      // Get ALL calendar events with meet URLs (auto-join feature)
      const calendarEvents = await this.prisma.calendarEvent.findMany({
        where: {
          meetUrl: {
            not: null,
          },
        },
      });

      this.logger.log(
        `Found ${calendarEvents.length} calendar events with meet URLs (checking ${now.toISOString()} to ${fiveMinutesLater.toISOString()})`,
      );

      for (const event of calendarEvents) {
        if (!event.meetUrl) {
          continue; // Skip events without meeting URLs
        }

        // Parse event date/time (Turkey timezone UTC+3)
        const eventDateTime = this.parseEventDateTime(event.date, event.time);
        const minutesUntil =
          (eventDateTime.getTime() - now.getTime()) / (1000 * 60);

        // Log each event for debugging
        this.logger.debug(
          `📅 "${event.title}" at ${event.date} ${event.time} → ${eventDateTime.toISOString()} (${minutesUntil.toFixed(1)} min)`,
        );

        // Check if meeting is starting within 5 minutes
        if (minutesUntil > 0 && minutesUntil <= 5) {
          // Check if bot already joined via Meeting table (not BotSession)
          const existingMeeting = await this.prisma.meeting.findFirst({
            where: {
              userId: event.userId,
              meetUrl: event.meetUrl,
              createdAt: {
                gte: new Date(Date.now() - 15 * 60 * 1000), // Within last 15 minutes
              },
            },
          });

          if (existingMeeting) {
            this.logger.log(
              `⏭️  Bot already sent for "${event.title}" (Meeting ID: ${existingMeeting.id})`,
            );
            continue;
          }

          // Send bot!
          this.logger.log(
            `🚀 AUTO-JOIN: "${event.title}" starts in ${minutesUntil.toFixed(1)} minutes. Sending bot now!`,
          );

          try {
            await this.meetingsService.startMeeting(event.userId, event.meetUrl, {
              source: 'calendar',
            });
            this.logger.log(`✅ Bot successfully auto-joined: ${event.title}`);
          } catch (error) {
            this.logger.error(
              `❌ Failed to auto-join ${event.title}: ${error.message}`,
            );
          }
        }
      }
    } catch (error) {
      this.logger.error(`Scheduler error: ${error.message}`);
    }
  }

  /**
   * Parse event date and time to UTC Date object
   * Input times are in Turkey timezone (UTC+3)
   */
  private parseEventDateTime(date: string, time: string): Date {
    // date: "2026-02-14"
    // time: "22:10" or "22:10 - 23:10"
    const timeStart = time.split(' - ')[0].trim();

    // Parse as Turkey time (UTC+3) by using ISO string with timezone offset
    const dateTimeStr = `${date}T${timeStart}:00+03:00`;

    return new Date(dateTimeStr);
  }
}
