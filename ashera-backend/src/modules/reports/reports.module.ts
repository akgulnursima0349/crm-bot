import { Module, forwardRef } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { AiModule } from '../ai/ai.module';
import { SlackModule } from '../slack/slack.module';
import { JiraModule } from '../jira/jira.module';
import { NotionModule } from '../notion/notion.module';

@Module({
  imports: [
    forwardRef(() => AiModule),
    forwardRef(() => SlackModule),
    forwardRef(() => JiraModule),
    forwardRef(() => NotionModule),
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
  exports: [ReportsService],
})
export class ReportsModule {}
