import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ChatService } from './chat.service';

class SendChatMessageDto {
  @IsString()
  message: string;

  @IsOptional()
  @IsString()
  meetingId?: string;
}

@ApiTags('Chat')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('send')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send a message to Ashera AI bot' })
  async sendMessage(
    @CurrentUser('id') userId: string,
    @Body() dto: SendChatMessageDto,
  ) {
    return this.chatService.sendMessage(userId, dto.message, dto.meetingId);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get chat history' })
  @ApiQuery({ name: 'meetingId', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async getChatHistory(
    @CurrentUser('id') userId: string,
    @Query('meetingId') meetingId?: string,
    @Query('limit') limit?: string,
  ) {
    return this.chatService.getChatHistory(
      userId,
      meetingId,
      limit ? parseInt(limit) : 50,
    );
  }
}
