import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { MeetingsModule } from './modules/meetings/meetings.module';
import { TranscriptsModule } from './modules/transcripts/transcripts.module';
import { ReportsModule } from './modules/reports/reports.module';
import { AiModule } from './modules/ai/ai.module';
import { ToolsModule } from './modules/tools/tools.module';
import { CalendarModule } from './modules/calendar/calendar.module';
import { MeetingBotModule } from './modules/meeting-bot/meeting-bot.module';
import { CrmModule } from './modules/crm/crm.module';
import { JiraModule } from './modules/jira/jira.module';
import { SlackModule } from './modules/slack/slack.module';
import { NotionModule } from './modules/notion/notion.module';
import { ChatModule } from './modules/chat/chat.module';
import { WebsocketModule } from './modules/websocket/websocket.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    UsersModule,
    MeetingsModule,
    TranscriptsModule,
    ReportsModule,
    AiModule,
    ToolsModule,
    CalendarModule,
    MeetingBotModule,
    CrmModule,
    JiraModule,
    SlackModule,
    NotionModule,
    ChatModule,
    WebsocketModule,
  ],
})
export class AppModule {}
