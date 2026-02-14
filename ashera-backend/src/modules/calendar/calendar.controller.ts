import {
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CalendarService } from './calendar.service';

@ApiTags('Calendar')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('calendar')
export class CalendarController {
  constructor(private readonly calendarService: CalendarService) {}

  @Get('events')
  @ApiOperation({ summary: 'Get calendar events (syncs with Google Calendar)' })
  async getEvents(@CurrentUser('id') userId: string) {
    return this.calendarService.syncCalendarEvents(userId);
  }

  @Post('events/:eventId/subscribe')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Subscribe Ashera bot to a calendar event' })
  async subscribe(
    @CurrentUser('id') userId: string,
    @Param('eventId') eventId: string,
  ) {
    return this.calendarService.subscribeToEvent(userId, eventId);
  }

  @Post('events/:eventId/unsubscribe')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Unsubscribe from a calendar event' })
  async unsubscribe(
    @CurrentUser('id') userId: string,
    @Param('eventId') eventId: string,
  ) {
    return this.calendarService.unsubscribeFromEvent(userId, eventId);
  }

  @Get('events/:eventId/pre-brief')
  @ApiOperation({ summary: 'Generate pre-meeting brief for a calendar event' })
  async getPreBrief(
    @CurrentUser('id') userId: string,
    @Param('eventId') eventId: string,
  ) {
    return this.calendarService.generatePreBrief(userId, eventId);
  }
}
