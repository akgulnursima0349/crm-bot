import { Module, forwardRef } from '@nestjs/common';
import { MeetingsService } from './meetings.service';
import { MeetingsController } from './meetings.controller';
import { VexaService } from './vexa.service';
import { AiModule } from '../ai/ai.module';
import { WebsocketModule } from '../websocket/websocket.module';
import { TranscriptsModule } from '../transcripts/transcripts.module';
import { ReportsModule } from '../reports/reports.module';
import { ToolsModule } from '../tools/tools.module';

@Module({
  imports: [
    forwardRef(() => AiModule),
    forwardRef(() => WebsocketModule),
    forwardRef(() => TranscriptsModule),
    forwardRef(() => ReportsModule),
    ToolsModule,
  ],
  controllers: [MeetingsController],
  providers: [MeetingsService, VexaService],
  exports: [MeetingsService, VexaService],
})
export class MeetingsModule {}
