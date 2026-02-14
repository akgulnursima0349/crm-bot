import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { MeetingsService } from './meetings.service';

class StartMeetingDto {
  @IsString()
  meetUrl: string;

  @IsOptional()
  @IsString()
  sector?: string;

  @IsOptional()
  @IsString()
  purpose?: string;
}

class StopMeetingDto {
  @IsString()
  meetingId: string;
}

@ApiTags('Meetings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('meetings')
export class MeetingsController {
  constructor(private readonly meetingsService: MeetingsService) {}

  @Post('start')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Start a meeting - send bot to Google Meet' })
  async startMeeting(
    @CurrentUser('id') userId: string,
    @Body() dto: StartMeetingDto,
  ) {
    return this.meetingsService.startMeeting(userId, dto.meetUrl, {
      sector: dto.sector,
      purpose: dto.purpose,
    });
  }

  @Post('stop')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Stop a meeting - remove bot and process' })
  async stopMeeting(
    @CurrentUser('id') userId: string,
    @Body() dto: StopMeetingDto,
  ) {
    return this.meetingsService.stopMeeting(userId, dto.meetingId);
  }

  @Get('status')
  @ApiOperation({ summary: 'Get current meeting status' })
  async getStatus(
    @CurrentUser('id') userId: string,
    @Query('meetingId') meetingId?: string,
  ) {
    return this.meetingsService.getMeetingStatus(userId, meetingId);
  }

  @Get()
  @ApiOperation({ summary: 'List all meetings' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async listMeetings(
    @CurrentUser('id') userId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.meetingsService.listMeetings(
      userId,
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get meeting by ID' })
  async getMeeting(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.meetingsService.getMeetingStatus(userId, id);
  }
}
