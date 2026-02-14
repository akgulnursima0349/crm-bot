import { Module, forwardRef } from '@nestjs/common';
import { AiService } from './ai.service';
import { GrokService } from './grok.service';
import { PromptBuilder } from './prompt-builder.service';
import { MeetingsModule } from '../meetings/meetings.module';

@Module({
  imports: [forwardRef(() => MeetingsModule)],
  providers: [AiService, GrokService, PromptBuilder],
  exports: [AiService, GrokService, PromptBuilder],
})
export class AiModule {}
