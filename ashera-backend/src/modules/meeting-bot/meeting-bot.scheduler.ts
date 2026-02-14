import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';
import { MeetingsService } from '../meetings/meetings.service';

@Injectable()
export class MeetingBotScheduler {
  private readonly logger = new Logger(MeetingBotScheduler.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly meetingsService: MeetingsService,
  ) {}

  /**
   * Check for upcoming subscribed meetings every minute
   * Send bot to meetings that are starting within 5 minutes
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async checkUpcomingMeetings() {
    this.logger.log('🔍 Checking for upcoming meetings...');

    try {
      const now = new Date();
      const fiveMinutesLater = new Date(now.getTime() + 5 * 60 * 1000);

      this.logger.log(`Current time: ${now.toISOString()}, Looking for meetings until: ${fiveMinutesLater.toISOString()}`);

      // Get all subscribed events
      const subscribedEvents = await this.prisma.calendarEvent.findMany({
        where: {
          subscribed: true,
        },
      });

      this.logger.log(`Found ${subscribedEvents.length} subscribed events`);

      for (const event of subscribedEvents) {
        // Parse event date and time
        const eventDateTime = this.parseEventDateTime(event.date, event.time);

        // DEBUG: Log every event's time for troubleshooting
        const minutesUntil = (eventDateTime.getTime() - now.getTime()) / (1000 * 60);
        this.logger.debug(
          `Event: "${event.title}" | Date: ${event.date} ${event.time} | Parsed: ${eventDateTime.toISOString()} | Minutes until: ${minutesUntil.toFixed(1)}`,
        );

        // Check if event is within the next 5 minutes
        if (eventDateTime >= now && eventDateTime <= fiveMinutesLater) {
          // Check if bot has already been sent for this event
          const existingSession = await this.prisma.botSession.findFirst({
            where: { eventId: event.id },
          });

          if (existingSession) {
            this.logger.log(
              `Bot already sent for event: ${event.title} (Session ID: ${existingSession.id})`,
            );
            continue;
          }

          // Check if event has a meeting URL
          if (!event.meetUrl) {
            this.logger.warn(
              `Event ${event.title} has no meeting URL. Skipping bot join.`,
            );
            continue;
          }

          // Send bot to meeting
          this.logger.log(
            `🚀 Meeting "${event.title}" starting at ${eventDateTime.toISOString()}. Sending bot now...`,
          );

          try {
            await this.meetingsService.startMeeting(event.userId, event.meetUrl);

            this.logger.log(`✅ Bot successfully sent to: ${event.title}`);
          } catch (error) {
            this.logger.error(
              `❌ Failed to send bot to ${event.title}: ${error.message}`,
            );
          }
        }
      }
    } catch (error) {
      this.logger.error(
        `Error in meeting scheduler: ${error.message}`,
      );
    }
  }

  /**
   * Parse event date and time into Date object
   * Assumes times are in Turkey timezone (UTC+3)
   */
  private parseEventDateTime(date: string, time: string): Date {
    // date format: "2024-02-14"
    // time format: "14:30" or "14:30 - 15:30"
    const timeStart = time.split(' - ')[0].trim();

    // Parse as UTC then adjust for Turkey timezone offset (+3 hours)
    const utcDate = new Date(`${date}T${timeStart}:00Z`);
    // Subtract 3 hours to convert Turkey time to UTC
    return new Date(utcDate.getTime() - 3 * 60 * 60 * 1000);
  }
}
