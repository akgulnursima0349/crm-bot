import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { NotionService, NotionReportData } from './notion.service';

@ApiTags('Notion')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notion')
export class NotionController {
  constructor(private readonly notionService: NotionService) {}

  @Post('pages')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Export report to Notion' })
  async exportToNotion(
    @CurrentUser('id') userId: string,
    @Body() data: NotionReportData,
  ) {
    return this.notionService.exportReport(userId, data);
  }
}
