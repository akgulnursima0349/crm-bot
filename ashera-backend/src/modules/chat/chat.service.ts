import { Injectable, Logger, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AiService } from '../ai/ai.service';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => AiService))
    private readonly aiService: AiService,
  ) {}

  /**
   * Send a message to Ashera AI bot and get response
   */
  async sendMessage(userId: string, message: string, meetingId?: string) {
    const response = await this.aiService.chat(userId, message, meetingId);

    return {
      role: 'bot' as const,
      text: response,
      timestamp: new Date().toLocaleTimeString('tr-TR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
  }

  /**
   * Get chat history for a user
   */
  async getChatHistory(userId: string, meetingId?: string, limit = 50) {
    const messages = await this.prisma.chatMessage.findMany({
      where: {
        userId,
        ...(meetingId ? { meetingId } : {}),
      },
      orderBy: { createdAt: 'asc' },
      take: limit,
    });

    return messages.map((m) => ({
      role: m.role as 'user' | 'bot',
      text: m.text,
      timestamp: m.createdAt.toLocaleTimeString('tr-TR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }));
  }
}
