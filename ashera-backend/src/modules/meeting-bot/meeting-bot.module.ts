import { Module, forwardRef } from '@nestjs/common';
import { MeetingBotService } from './meeting-bot.service';
import { MeetingBotScheduler } from './meeting-bot.scheduler';
import { PrismaModule } from '../../prisma/prisma.module';
import { MeetingsModule } from '../meetings/meetings.module';

@Module({
  imports: [PrismaModule, forwardRef(() => MeetingsModule)],
  providers: [MeetingBotService, MeetingBotScheduler],
  exports: [MeetingBotService],
})
export class MeetingBotModule {}
