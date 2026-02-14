import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class TranscriptsService {
  private readonly logger = new Logger(TranscriptsService.name);

  constructor(private readonly prisma: PrismaService) { }

  /**
   * Create a transcript from Vexa transcript chunks
   */
  async createFromChunks(
    meetingId: string,
    meetUrl: string,
    chunks: { speaker: string; content: string; timestamp: string | number | any }[],
  ) {
    this.logger.log(`Creating transcript from ${chunks.length} chunks`);

    // Extract company name from the first non-bot speaker or use URL
    const speakers = [...new Set(chunks.map((c) => c.speaker))];
    const company = speakers.find((s) => !s.toLowerCase().includes('bot')) || 'Unknown';

    // Calculate duration from timestamps
    const duration = this.calculateDuration(chunks);

    // Build full text - ensure timestamps are strings
    const fullText = chunks
      .map((c) => `[${String(c.timestamp || '00:00')}] ${c.speaker}: ${c.content}`)
      .join('\n');

    const transcript = await this.prisma.transcript.create({
      data: {
        meetingId,
        title: `Meeting - ${company} - ${new Date().toLocaleDateString('tr-TR')}`,
        company,
        duration,
        fullText,
        speakers: {
          create: chunks.map((chunk, index) => ({
            name: chunk.speaker,
            content: chunk.content,
            timestamp: String(chunk.timestamp || '00:00'), // Ensure string for DB
            orderIndex: index,
          })),
        },
      },
      include: { speakers: true },
    });

    this.logger.log(`Transcript created successfully: ${transcript.id}`);
    return transcript;
  }

  /**
   * List all transcripts for a user
   */
  async findAllByUser(userId: string, search?: string) {
    const transcripts = await this.prisma.transcript.findMany({
      where: {
        meeting: { userId },
        ...(search
          ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { company: { contains: search, mode: 'insensitive' } },
            ],
          }
          : {}),
      },
      include: {
        speakers: {
          orderBy: { orderIndex: 'asc' },
        },
        meeting: {
          select: { id: true, meetUrl: true, startedAt: true, endedAt: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Map to frontend format
    return transcripts.map((t) => ({
      id: t.id,
      title: t.title,
      date: t.createdAt.toISOString().split('T')[0],
      duration: t.duration || '0 dk',
      company: t.company || 'Unknown',
      speakers: t.speakers.map((s) => ({
        name: s.name,
        content: s.content,
        timestamp: s.timestamp,
      })),
    }));
  }

  /**
   * Get a single transcript by ID
   */
  async findById(id: string, userId: string) {
    const transcript = await this.prisma.transcript.findFirst({
      where: {
        id,
        meeting: { userId },
      },
      include: {
        speakers: { orderBy: { orderIndex: 'asc' } },
        meeting: {
          select: { id: true, meetUrl: true, startedAt: true, endedAt: true },
        },
      },
    });

    if (!transcript) {
      throw new NotFoundException('Transcript not found');
    }

    return {
      id: transcript.id,
      title: transcript.title,
      date: transcript.createdAt.toISOString().split('T')[0],
      duration: transcript.duration || '0 dk',
      company: transcript.company || 'Unknown',
      speakers: transcript.speakers.map((s) => ({
        name: s.name,
        content: s.content,
        timestamp: s.timestamp,
      })),
    };
  }

  private calculateDuration(
    chunks: { timestamp: string | number | any }[],
  ): string {
    if (chunks.length === 0) return '0 dk';

    try {
      const lastTimestamp = chunks[chunks.length - 1].timestamp;

      // Handle different formats: "MM:SS", "HH:MM:SS", or just seconds as number
      if (typeof lastTimestamp === 'number') {
        const minutes = Math.floor(lastTimestamp / 60);
        return minutes > 0 ? `${minutes} dk` : '1 dk';
      }

      // Ensure timestamp is a string
      const timestampStr = String(lastTimestamp || '00:00');

      // Check if it's a decimal number as string (e.g., "4.54")
      const asNumber = parseFloat(timestampStr);
      if (!isNaN(asNumber) && timestampStr.includes('.')) {
        const minutes = Math.floor(asNumber / 60);
        return minutes > 0 ? `${minutes} dk` : '1 dk';
      }

      // Handle time format "MM:SS" or "HH:MM:SS"
      const parts = timestampStr.split(':');
      if (parts.length >= 2) {
        const minutes = parseInt(parts[0]) || 0;
        return minutes > 0 ? `${minutes} dk` : '1 dk';
      }
    } catch (error) {
      this.logger.warn(`Failed to calculate duration: ${error.message}`);
    }

    return '1 dk';
  }
}
