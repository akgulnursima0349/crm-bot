import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { IsString, IsArray, IsOptional } from 'class-validator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JiraService } from './jira.service';

class CreateJiraTasksDto {
  @IsArray()
  tasks: {
    summary: string;
    description: string;
    projectKey?: string;
    assignee?: string;
    dueDate?: string;
  }[];
}

class CreateFromReportDto {
  @IsString()
  reportId: string;

  @IsArray()
  nextSteps: string[];

  @IsString()
  meetingTitle: string;

  @IsOptional()
  @IsString()
  assignee?: string;

  @IsOptional()
  @IsString()
  dueDate?: string;

  @IsOptional()
  @IsString()
  projectKey?: string;
}

@ApiTags('Jira')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('jira')
export class JiraController {
  constructor(private readonly jiraService: JiraService) {}

  @Post('tasks')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create Jira tasks from meeting action items' })
  async createTasks(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateJiraTasksDto,
  ) {
    return this.jiraService.createTasks(userId, dto.tasks);
  }

  @Post('tasks/from-report')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create Jira tasks from report next steps' })
  async createFromReport(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateFromReportDto,
  ) {
    return this.jiraService.createTasksFromReport(
      userId,
      dto.reportId,
      dto.nextSteps,
      dto.meetingTitle,
      { assignee: dto.assignee, dueDate: dto.dueDate, projectKey: dto.projectKey },
    );
  }
}
