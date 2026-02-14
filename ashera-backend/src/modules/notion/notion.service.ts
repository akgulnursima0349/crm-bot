import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ToolsService } from '../tools/tools.service';
import axios from 'axios';

export interface NotionReportData {
  title: string;
  summary: string;
  salesScore: number;
  sentiment: string;
  nextSteps: string[];
  riskAnalysis: string;
  generalAnalysis?: any;
  emotionAnalysis?: any;
}

@Injectable()
export class NotionService {
  private readonly logger = new Logger(NotionService.name);
  private readonly notionPageId: string;

  constructor(
    private readonly toolsService: ToolsService,
    private readonly configService: ConfigService,
  ) {
    // Get Notion parent page ID from environment
    this.notionPageId = this.configService.get<string>(
      'NOTION_PARENT_PAGE_ID',
      '', // Empty default - will need to be configured
    );
  }

  /**
   * Export meeting report to Notion as a new page
   */
  async exportReport(userId: string, data: NotionReportData) {
    const token = await this.toolsService.getApiKey(userId, 'notion');

    if (!token) {
      this.logger.warn('Notion token not configured');
      return { success: false, message: 'Notion token yapılandırılmamış' };
    }

    if (!this.notionPageId) {
      this.logger.warn('Notion parent page ID not configured');
      return { success: false, message: 'Notion sayfa ID\'si yapılandırılmamış (NOTION_PARENT_PAGE_ID)' };
    }

    try {
      // Create a page in Notion
      const response = await axios.post(
        'https://api.notion.com/v1/pages',
        {
          parent: {
            type: 'page_id',
            page_id: this.notionPageId,
          },
          properties: {
            title: {
              title: [
                {
                  text: { content: `Ashera Rapor: ${data.title}` },
                },
              ],
            },
          },
          children: [
            // Header
            {
              object: 'block',
              type: 'heading_1',
              heading_1: {
                rich_text: [
                  { text: { content: `Toplantı Raporu: ${data.title}` } },
                ],
              },
            },
            // Summary
            {
              object: 'block',
              type: 'heading_2',
              heading_2: {
                rich_text: [{ text: { content: 'Yönetici Özeti' } }],
              },
            },
            {
              object: 'block',
              type: 'paragraph',
              paragraph: {
                rich_text: [{ text: { content: data.summary } }],
              },
            },
            // Metrics
            {
              object: 'block',
              type: 'heading_2',
              heading_2: {
                rich_text: [{ text: { content: 'Metrikler' } }],
              },
            },
            {
              object: 'block',
              type: 'bulleted_list_item',
              bulleted_list_item: {
                rich_text: [
                  { text: { content: `Satış Skoru: %${data.salesScore}` } },
                ],
              },
            },
            {
              object: 'block',
              type: 'bulleted_list_item',
              bulleted_list_item: {
                rich_text: [
                  { text: { content: `Duygu Analizi: ${data.sentiment}` } },
                ],
              },
            },
            // Risk Analysis
            {
              object: 'block',
              type: 'heading_2',
              heading_2: {
                rich_text: [{ text: { content: 'Risk Analizi' } }],
              },
            },
            {
              object: 'block',
              type: 'paragraph',
              paragraph: {
                rich_text: [{ text: { content: data.riskAnalysis } }],
              },
            },
            // Next Steps
            {
              object: 'block',
              type: 'heading_2',
              heading_2: {
                rich_text: [{ text: { content: 'Sıradaki Adımlar' } }],
              },
            },
            ...data.nextSteps.map((step) => ({
              object: 'block' as const,
              type: 'to_do' as const,
              to_do: {
                rich_text: [{ text: { content: step } }],
                checked: false,
              },
            })),
            // Footer
            {
              object: 'block',
              type: 'divider',
              divider: {},
            },
            {
              object: 'block',
              type: 'paragraph',
              paragraph: {
                rich_text: [
                  {
                    text: { content: 'Bu rapor Ashera AI tarafından otomatik oluşturulmuştur.' },
                    annotations: { italic: true, color: 'gray' },
                  },
                ],
              },
            },
          ],
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Notion-Version': '2022-06-28',
          },
        },
      );

      return {
        success: true,
        pageId: response.data.id,
        url: response.data.url,
      };
    } catch (error) {
      this.logger.error(`Notion export failed: ${error.message}`);
      return { success: false, error: error.message };
    }
  }
}
