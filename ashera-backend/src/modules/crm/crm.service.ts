import { Injectable, Logger, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ToolsService } from '../tools/tools.service';
import { AiService } from '../ai/ai.service';
import axios from 'axios';

@Injectable()
export class CrmService {
  private readonly logger = new Logger(CrmService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly toolsService: ToolsService,
    @Inject(forwardRef(() => AiService))
    private readonly aiService: AiService,
  ) {}

  /**
   * Get CRM contacts for a user - from external CRM or local DB
   */
  async getContacts(userId: string) {
    const apiKey = await this.toolsService.getApiKey(userId, 'crm');

    if (apiKey) {
      await this.syncFromExternalCRM(userId, apiKey);
    }

    return this.prisma.cRMContact.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
    });
  }

  /**
   * Get a specific CRM contact
   */
  async getContact(userId: string, contactId: string) {
    return this.prisma.cRMContact.findFirst({
      where: { id: contactId, userId },
    });
  }

  /**
   * Search contacts by company name
   */
  async findByCompany(userId: string, company: string) {
    return this.prisma.cRMContact.findFirst({
      where: {
        userId,
        company: { contains: company, mode: 'insensitive' },
      },
    });
  }

  /**
   * Get pre-meeting brief with CRM data
   */
  async getPreMeetingBrief(userId: string, contactId: string) {
    const contact = await this.prisma.cRMContact.findFirst({
      where: { id: contactId, userId },
    });

    const hasCRM = await this.toolsService.hasValidApiKey(userId, 'crm');

    // Get enabled tools for profession context
    const enabledTools = await this.toolsService.getEnabledTools(userId);
    const enabledToolIds = enabledTools.map((t) => t.toolId);

    // Get previous meetings with this company
    let previousMeetings = '';
    if (contact) {
      const transcripts = await this.prisma.transcript.findMany({
        where: {
          company: contact.company,
          meeting: { userId },
        },
        include: { report: true },
        orderBy: { createdAt: 'desc' },
        take: 5,
      });

      previousMeetings = transcripts
        .map(
          (t) =>
            `[${t.createdAt.toISOString().split('T')[0]}] ${t.title}: ${t.report?.summary || 'Özet mevcut değil'}`,
        )
        .join('\n');
    }

    const brief = await this.aiService.generatePreMeetingBrief(
      contact ? JSON.stringify(contact) : '',
      previousMeetings,
      hasCRM,
      enabledToolIds,
    );

    return {
      contact: contact
        ? {
            id: contact.id,
            name: contact.name,
            company: contact.company,
            title: contact.title,
            dealSize: contact.dealSize,
            history: contact.history,
          }
        : null,
      mode: hasCRM ? 'crm' : 'archive',
      brief,
    };
  }

  /**
   * Generate pre-meeting brief WITHOUT CRM - uses past meeting reports
   */
  async getPreMeetingBriefFromArchive(userId: string, company?: string) {
    const enabledTools = await this.toolsService.getEnabledTools(userId);
    const enabledToolIds = enabledTools.map((t) => t.toolId);

    let previousMeetings = '';

    if (company) {
      const transcripts = await this.prisma.transcript.findMany({
        where: {
          company: { contains: company, mode: 'insensitive' },
          meeting: { userId },
        },
        include: { report: true },
        orderBy: { createdAt: 'desc' },
        take: 5,
      });

      previousMeetings = transcripts
        .map(
          (t) =>
            `[${t.createdAt.toISOString().split('T')[0]}] ${t.title} (${t.company}): ${t.report?.summary || 'Özet mevcut değil'}`,
        )
        .join('\n');
    } else {
      const transcripts = await this.prisma.transcript.findMany({
        where: { meeting: { userId } },
        include: { report: true },
        orderBy: { createdAt: 'desc' },
        take: 5,
      });

      previousMeetings = transcripts
        .map(
          (t) =>
            `[${t.createdAt.toISOString().split('T')[0]}] ${t.title} (${t.company}): ${t.report?.summary || 'Özet mevcut değil'}`,
        )
        .join('\n');
    }

    const brief = await this.aiService.generatePreMeetingBrief(
      '',
      previousMeetings,
      false,
      enabledToolIds,
    );

    return {
      contact: null,
      mode: 'archive' as const,
      brief,
    };
  }

  /**
   * Update CRM contact after meeting
   */
  async updateContactAfterMeeting(
    userId: string,
    contactId: string,
    meetingNote: string,
  ) {
    const contact = await this.prisma.cRMContact.findFirst({
      where: { id: contactId, userId },
    });

    if (!contact) return;

    const dateStr = new Date().toISOString().split('T')[0];

    await this.prisma.cRMContact.update({
      where: { id: contactId },
      data: {
        history: [...contact.history, `${dateStr}: ${meetingNote}`],
      },
    });
  }

  /**
   * Sync contacts from external CRM (Salesforce/HubSpot)
   */
  private async syncFromExternalCRM(userId: string, apiKey: string) {
    try {
      // Try HubSpot API first
      const response = await axios.get(
        'https://api.hubapi.com/crm/v3/objects/contacts',
        {
          headers: { Authorization: `Bearer ${apiKey}` },
          params: { limit: 50, properties: 'firstname,lastname,company,jobtitle,email,phone' },
        },
      );

      const contacts = response.data.results || [];

      for (const contact of contacts) {
        const props = contact.properties || {};
        const name = `${props.firstname || ''} ${props.lastname || ''}`.trim();

        await this.prisma.cRMContact.upsert({
          where: { id: contact.id },
          update: {
            name: name || 'Unknown',
            company: props.company || '',
            title: props.jobtitle || '',
            email: props.email || '',
            phone: props.phone || '',
          },
          create: {
            id: contact.id,
            userId,
            externalId: contact.id,
            name: name || 'Unknown',
            company: props.company || '',
            title: props.jobtitle || '',
            email: props.email || '',
            phone: props.phone || '',
          },
        });
      }
    } catch (error) {
      this.logger.warn(`CRM sync failed (will use local data): ${error.message}`);
    }
  }
}
