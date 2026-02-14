import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { IsString, IsBoolean, IsArray, ValidateNested, IsOptional, IsObject } from 'class-validator';
import { Type } from 'class-transformer';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ToolsService } from './tools.service';

class ToolSettingItem {
  @IsString()
  toolId: string;

  @IsBoolean()
  enabled: boolean;
}

class UpdateToolSettingsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ToolSettingItem)
  tools: ToolSettingItem[];
}

class SetApiKeyDto {
  @IsString()
  toolId: string;

  @IsString()
  apiKey: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

@ApiTags('Tools & Settings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('settings')
export class ToolsController {
  constructor(private readonly toolsService: ToolsService) {}

  @Get('tools')
  @ApiOperation({ summary: 'Get all tool settings' })
  async getToolSettings(@CurrentUser('id') userId: string) {
    return this.toolsService.getToolSettings(userId);
  }

  @Post('tools')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update tool settings (enable/disable)' })
  async updateToolSettings(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateToolSettingsDto,
  ) {
    return this.toolsService.updateToolSettings(userId, dto.tools);
  }

  @Post('api-keys')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Store encrypted API key for a tool' })
  async setApiKey(
    @CurrentUser('id') userId: string,
    @Body() dto: SetApiKeyDto,
  ) {
    return this.toolsService.setApiKey(userId, dto.toolId, dto.apiKey, dto.metadata);
  }

  @Delete('api-keys/:toolId')
  @ApiOperation({ summary: 'Remove API key for a tool' })
  async removeApiKey(
    @CurrentUser('id') userId: string,
    @Param('toolId') toolId: string,
  ) {
    return this.toolsService.removeApiKey(userId, toolId);
  }
}
