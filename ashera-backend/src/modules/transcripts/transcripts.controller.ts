import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { TranscriptsService } from './transcripts.service';

@ApiTags('Transcripts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('transcripts')
export class TranscriptsController {
  constructor(private readonly transcriptsService: TranscriptsService) {}

  @Get()
  @ApiOperation({ summary: 'List all transcripts' })
  @ApiQuery({ name: 'search', required: false })
  async findAll(
    @CurrentUser('id') userId: string,
    @Query('search') search?: string,
  ) {
    return this.transcriptsService.findAllByUser(userId, search);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get transcript by ID' })
  async findOne(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.transcriptsService.findById(id, userId);
  }
}
