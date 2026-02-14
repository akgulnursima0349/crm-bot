import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ReportsService } from './reports.service';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get()
  @ApiOperation({ summary: 'List all reports' })
  async findAll(@CurrentUser('id') userId: string) {
    return this.reportsService.findAllByUser(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get report by ID' })
  async findOne(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.reportsService.findById(id, userId);
  }

  @Get('transcript/:transcriptId')
  @ApiOperation({ summary: 'Get report by transcript ID' })
  async findByTranscript(
    @CurrentUser('id') userId: string,
    @Param('transcriptId') transcriptId: string,
  ) {
    return this.reportsService.findByTranscriptId(transcriptId, userId);
  }
}
