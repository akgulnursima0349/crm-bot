import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { EncryptionUtil } from '../../common/utils/encryption';

@Injectable()
export class ToolsService {
  private readonly logger = new Logger(ToolsService.name);
  private readonly encryptionKey: string;

  // Default tools that are always enabled (no user configuration needed)
  private readonly defaultTools = ['calendar'];

  // Configurable tools that users can enable/disable
  private readonly configurableTools = ['reports', 'live-brief', 'crm', 'jira', 'slack', 'notion'];

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    this.encryptionKey = this.configService.get<string>(
      'ENCRYPTION_KEY',
      'default-encryption-key-32chars!!',
    );
  }

  /**
   * Get all tool settings for a user
   * Only returns configurable tools (CRM, Jira, Slack, Notion)
   * Default tools (Calendar, Reports, Live-brief) are always enabled and not returned
   */
  async getToolSettings(userId: string) {
    const settings = await this.prisma.userToolSetting.findMany({
      where: { userId },
    });

    const apiKeys = await this.prisma.userApiKey.findMany({
      where: { userId },
      select: { toolId: true, isValid: true },
    });

    // Only return configurable tools (exclude default tools)
    return this.configurableTools.map((toolId) => {
      const setting = settings.find((s) => s.toolId === toolId);
      const apiKey = apiKeys.find((k) => k.toolId === toolId);

      return {
        toolId,
        enabled: setting?.enabled ?? false,
        hasApiKey: !!apiKey,
        apiKeyValid: apiKey?.isValid ?? false,
      };
    });
  }

  /**
   * Get only enabled tools for a user
   * Includes default tools (always enabled) + user-configured enabled tools
   */
  async getEnabledTools(userId: string) {
    const userSettings = await this.prisma.userToolSetting.findMany({
      where: { userId, enabled: true },
    });

    // Add default tools (always enabled)
    const defaultToolSettings = this.defaultTools.map((toolId) => ({
      id: `default-${toolId}`,
      userId,
      toolId,
      enabled: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    return [...defaultToolSettings, ...userSettings];
  }

  /**
   * Update tool settings (bulk toggle)
   */
  async updateToolSettings(
    userId: string,
    tools: { toolId: string; enabled: boolean }[],
  ) {
    const operations = tools.map((tool) =>
      this.prisma.userToolSetting.upsert({
        where: {
          userId_toolId: { userId, toolId: tool.toolId },
        },
        update: { enabled: tool.enabled },
        create: {
          userId,
          toolId: tool.toolId,
          enabled: tool.enabled,
        },
      }),
    );

    await this.prisma.$transaction(operations);

    return this.getToolSettings(userId);
  }

  /**
   * Store an encrypted API key for a tool with optional metadata
   */
  async setApiKey(
    userId: string,
    toolId: string,
    apiKey: string,
    metadata?: Record<string, any>,
  ) {
    const encryptedKey = EncryptionUtil.encrypt(apiKey, this.encryptionKey);

    await this.prisma.userApiKey.upsert({
      where: {
        userId_toolId: { userId, toolId },
      },
      update: {
        encryptedKey,
        isValid: true,
        ...(metadata && { metadata }),
      },
      create: {
        userId,
        toolId,
        encryptedKey,
        isValid: true,
        ...(metadata && { metadata }),
      },
    });

    return { toolId, hasApiKey: true, apiKeyValid: true };
  }

  /**
   * Get metadata for a tool (e.g., Jira domain, project key)
   */
  async getMetadata(
    userId: string,
    toolId: string,
  ): Promise<Record<string, any> | null> {
    const record = await this.prisma.userApiKey.findUnique({
      where: {
        userId_toolId: { userId, toolId },
      },
      select: { metadata: true },
    });

    return record?.metadata as Record<string, any> | null;
  }

  /**
   * Get decrypted API key for internal use
   */
  async getApiKey(userId: string, toolId: string): Promise<string | null> {
    const record = await this.prisma.userApiKey.findUnique({
      where: {
        userId_toolId: { userId, toolId },
      },
    });

    if (!record) return null;

    try {
      return EncryptionUtil.decrypt(record.encryptedKey, this.encryptionKey);
    } catch (error) {
      this.logger.error(`Failed to decrypt API key for ${toolId}`);
      return null;
    }
  }

  /**
   * Remove an API key
   */
  async removeApiKey(userId: string, toolId: string) {
    await this.prisma.userApiKey.deleteMany({
      where: { userId, toolId },
    });

    return { toolId, hasApiKey: false };
  }

  /**
   * Validate if a tool has a configured API key
   */
  async hasValidApiKey(userId: string, toolId: string): Promise<boolean> {
    const record = await this.prisma.userApiKey.findUnique({
      where: {
        userId_toolId: { userId, toolId },
      },
    });

    return !!record?.isValid;
  }
}
