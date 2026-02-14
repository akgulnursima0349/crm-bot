import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { ToolsService } from '../tools/tools.service';
import axios from 'axios';

export interface JiraTaskInput {
  summary: string;
  description: string;
  projectKey?: string;
  issueType?: string;
  assignee?: string;
  dueDate?: string; // YYYY-MM-DD
}

@Injectable()
export class JiraService {
  private readonly logger = new Logger(JiraService.name);
  private readonly jiraDomain: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly toolsService: ToolsService,
    private readonly configService: ConfigService,
  ) {
    // Get Jira domain from environment or use default
    this.jiraDomain = this.configService.get<string>(
      'JIRA_DOMAIN',
      'your-domain.atlassian.net',
    );
  }

  /**
   * Find Jira user account ID by name or email
   */
  private async findJiraUser(
    jiraDomain: string,
    userEmail: string,
    apiToken: string,
    nameOrEmail: string,
  ): Promise<string | null> {
    try {
      const response = await axios.get(
        `https://${jiraDomain}/rest/api/3/user/search`,
        {
          params: { query: nameOrEmail },
          headers: {
            Authorization: `Basic ${Buffer.from(`${userEmail}:${apiToken}`).toString('base64')}`,
          },
        },
      );

      // Return the first matching user's accountId
      if (response.data && response.data.length > 0) {
        return response.data[0].accountId;
      }
      return null;
    } catch (error) {
      this.logger.warn(`Failed to find Jira user: ${nameOrEmail}`);
      return null;
    }
  }

  /**
   * Create tasks in Jira from meeting action items
   */
  async createTasks(
    userId: string,
    tasks: JiraTaskInput[],
  ) {
    const apiToken = await this.toolsService.getApiKey(userId, 'jira');

    if (!apiToken) {
      this.logger.warn('Jira API token not configured');
      return {
        success: false,
        message: 'Jira API token yapılandırılmamış',
        tasks: tasks.map((t) => ({
          ...t,
          status: 'skipped',
          reason: 'API token eksik',
        })),
      };
    }

    // Get user email for Jira authentication
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });

    if (!user?.email) {
      this.logger.error('User email not found for Jira authentication');
      return {
        success: false,
        message: 'Kullanıcı email bulunamadı',
        tasks: tasks.map((t) => ({
          ...t,
          status: 'failed',
          reason: 'Email eksik',
        })),
      };
    }

    // Get user's Jira configuration (domain, projectKey)
    const metadata = await this.toolsService.getMetadata(userId, 'jira');
    const jiraDomain = metadata?.domain || this.jiraDomain;
    const defaultProjectKey = metadata?.projectKey || 'KAN';

    if (!metadata?.domain || !metadata?.projectKey) {
      this.logger.warn('Jira domain or project key not configured in user settings');
    }

    const results: Array<{ summary: string; status: string; key?: string; url?: string; error?: string }> = [];

    for (const task of tasks) {
      try {
        // Jira Cloud REST API
        const fields: any = {
              project: { key: task.projectKey || defaultProjectKey },
              summary: task.summary,
              description: {
                type: 'doc',
                version: 1,
                content: [
                  {
                    type: 'paragraph',
                    content: [
                      {
                        type: 'text',
                        text: task.description,
                      },
                    ],
                  },
                ],
              },
              issuetype: { name: task.issueType || 'Task' },
            };

            // Find assignee by name or email
            if (task.assignee) {
              const accountId = await this.findJiraUser(
                jiraDomain,
                user.email,
                apiToken,
                task.assignee,
              );
              if (accountId) {
                fields.assignee = { accountId };
              } else {
                this.logger.warn(`Could not find Jira user: ${task.assignee}`);
              }
            }
            if (task.dueDate) {
              fields.duedate = task.dueDate;
            }

        const response = await axios.post(
          `https://${jiraDomain}/rest/api/3/issue`,
          { fields },
          {
            headers: {
              Authorization: `Basic ${Buffer.from(`${user.email}:${apiToken}`).toString('base64')}`,
              'Content-Type': 'application/json',
            },
          },
        );

        results.push({
          summary: task.summary,
          status: 'created',
          key: response.data.key,
          url: response.data.self,
        });
      } catch (error) {
        this.logger.error(`Jira task creation failed: ${error.message}`);
        if (error.response?.data) {
          this.logger.error(
            `Jira API Error Details: ${JSON.stringify(error.response.data)}`,
          );
        }
        results.push({
          summary: task.summary,
          status: 'failed',
          error: error.message,
        });
      }
    }

    return {
      success: results.some((r) => r.status === 'created'),
      tasks: results,
    };
  }

  /**
   * Create tasks from report next steps
   */
  async createTasksFromReport(
    userId: string,
    reportId: string,
    nextSteps: string[],
    meetingTitle: string,
    options?: { assignee?: string; dueDate?: string; projectKey?: string },
  ) {
    const tasks: JiraTaskInput[] = nextSteps.map((step) => ({
      summary: `[Ashera] ${step}`,
      description: `Toplantı: ${meetingTitle}\nRapor ID: ${reportId}\nOtomatik oluşturuldu - Ashera AI Meeting Analysis`,
      assignee: options?.assignee,
      dueDate: options?.dueDate,
      projectKey: options?.projectKey,
    }));

    return this.createTasks(userId, tasks);
  }
}
