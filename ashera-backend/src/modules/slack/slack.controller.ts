import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  Res,
  UseGuards,
  HttpCode,
  HttpStatus,
  Logger,
  Delete,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { Response } from 'express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { SlackService } from './slack.service';

class SendSlackMessageDto {
  @IsString()
  channel: string;

  @IsString()
  text: string;
}

@ApiTags('Slack')
@Controller('slack')
export class SlackController {
  private readonly logger = new Logger(SlackController.name);

  constructor(private readonly slackService: SlackService) {}

  /**
   * Get OAuth authorization URL
   */
  @Get('oauth/url')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get Slack OAuth authorization URL' })
  getAuthUrl(@CurrentUser('id') userId: string) {
    const url = this.slackService.getAuthorizationUrl(userId);
    return { url };
  }

  /**
   * Handle OAuth callback from Slack
   */
  @Get('oauth/callback')
  @ApiOperation({ summary: 'Handle Slack OAuth callback' })
  async handleOAuthCallback(
    @Query('code') code: string,
    @Query('state') state: string,
    @Res() res: Response,
  ) {
    try {
      const result = await this.slackService.handleOAuthCallback(code, state);

      // Redirect to frontend with success message
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      res.redirect(
        `${frontendUrl}/dashboard?slack=connected&team=${encodeURIComponent(result.teamName)}`,
      );
    } catch (error) {
      this.logger.error('OAuth callback error:', error);
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      res.redirect(`${frontendUrl}/dashboard?slack=error`);
    }
  }

  /**
   * Handle Slack events (messages, mentions)
   */
  @Post('events')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Handle Slack events webhook' })
  async handleEvent(@Body() body: any) {
    // URL verification challenge
    if (body.type === 'url_verification') {
      return { challenge: body.challenge };
    }

    // Handle event
    if (body.event) {
      const { team_id, event } = body;

      // Handle message events
      if (event.type === 'message' && !event.subtype) {
        // Process message asynchronously
        setImmediate(() => {
          this.slackService.handleMessage(team_id, event).catch((err) => {
            this.logger.error('Error handling Slack message:', err);
          });
        });
      }

      // Handle app_mention events
      if (event.type === 'app_mention') {
        setImmediate(() => {
          this.slackService.handleMessage(team_id, event).catch((err) => {
            this.logger.error('Error handling Slack mention:', err);
          });
        });
      }
    }

    // Slack expects a 200 OK immediately
    return { ok: true };
  }

  /**
   * Get user's connected workspace info
   */
  @Get('workspace')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get connected Slack workspace' })
  async getWorkspace(@CurrentUser('id') userId: string) {
    const workspace = await this.slackService.getUserWorkspace(userId);
    return { workspace };
  }

  /**
   * Disconnect Slack workspace
   */
  @Delete('workspace')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Disconnect Slack workspace' })
  async disconnectWorkspace(@CurrentUser('id') userId: string) {
    return this.slackService.disconnectWorkspace(userId);
  }

  /**
   * Legacy: Send a message to Slack channel (using user token)
   */
  @Post('messages')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send a message to Slack channel (legacy)' })
  async sendMessage(
    @CurrentUser('id') userId: string,
    @Body() dto: SendSlackMessageDto,
  ) {
    return this.slackService.sendMessage(userId, dto.channel, dto.text);
  }
}
