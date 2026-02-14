import { Module, forwardRef } from '@nestjs/common';
import { CalendarService } from './calendar.service';
import { CalendarController } from './calendar.controller';
import { CalendarScheduler } from './calendar.scheduler';
import { ToolsModule } from '../tools/tools.module';
import { MeetingsModule } from '../meetings/meetings.module';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [ToolsModule, MeetingsModule, forwardRef(() => AiModule)],
  controllers: [CalendarController],
  providers: [CalendarService, CalendarScheduler],
  exports: [CalendarService],
})
export class CalendarModule {}
