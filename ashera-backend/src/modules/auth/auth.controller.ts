import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Req,
  Res,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { IsEmail, IsString, IsOptional } from 'class-validator';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

class DemoLoginDto {
  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  name?: string;
}

class GoogleTokenDto {
  @IsString()
  token: string; // Google ID token from frontend
}

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) { }

  /**
   * Google OAuth - redirect to Google
   */
  @Get('google')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Initiate Google OAuth flow' })
  async googleAuth() {
    // Guard redirects to Google
  }

  /**
   * Google OAuth - callback
   */
  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Google OAuth callback' })
  async googleAuthCallback(@Req() req, @Res() res) {
    const result = await this.authService.generateTokens(
      req.user.id,
      req.user.email,
    );

    const frontendUrl = this.configService.get<string>('FRONTEND_URL');
    // Redirect to frontend with token - go to onboarding first for tool selection
    res.redirect(
      `${frontendUrl}/onboarding?token=${result.accessToken}`,
    );
  }

  /**
   * Google token verification (frontend sends Google ID token)
   */
  @Post('google/token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify Google ID token from frontend' })
  async googleTokenLogin(@Body() dto: GoogleTokenDto) {
    const { OAuth2Client } = require('google-auth-library');
    const client = new OAuth2Client(
      this.configService.get<string>('GOOGLE_CLIENT_ID'),
    );

    try {
      const ticket = await client.verifyIdToken({
        idToken: dto.token,
        audience: this.configService.get<string>('GOOGLE_CLIENT_ID'),
      });
      const payload = ticket.getPayload();

      const user = await this.authService.validateGoogleUser({
        googleId: payload.sub,
        email: payload.email,
        name: payload.name,
        avatar: payload.picture,
      });

      return this.authService.generateTokens(user.id, user.email);
    } catch (error) {
      throw new Error('Invalid Google token');
    }
  }

  /**
   * Demo login (development only - no OAuth required)
   */
  @Post('demo')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Demo login for development' })
  async demoLogin(@Body() dto: DemoLoginDto) {
    return this.authService.demoLogin(
      dto.email || 'demo@ashera.ai',
      dto.name || 'Demo User',
    );
  }

  /**
   * Get current user profile
   */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get current user profile' })
  async getProfile(@CurrentUser() user) {
    return user;
  }

  /**
   * Logout (client-side token deletion, server-side optional)
   */
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logout' })
  async logout() {
    return { message: 'Logged out successfully' };
  }
}
