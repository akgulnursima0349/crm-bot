import { Module } from '@nestjs/common';
import { SlackService } from './slack.service';
import { SlackController } from './slack.controller';
import { ToolsModule } from '../tools/tools.module';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [ToolsModule, PrismaModule],
  controllers: [SlackController],
  providers: [SlackService],
  exports: [SlackService],
})
export class SlackModule {}
