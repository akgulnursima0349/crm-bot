import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';

export interface GoogleProfile {
  googleId: string;
  email: string;
  name: string;
  avatar?: string;
  accessToken?: string;
  refreshToken?: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  async validateGoogleUser(profile: GoogleProfile) {
    let user = await this.usersService.findByGoogleId(profile.googleId);

    if (!user) {
      user = await this.usersService.findByEmail(profile.email);
      if (user) {
        // Link Google account to existing user
        user = await this.usersService.update(user.id, {
          googleId: profile.googleId,
          avatar: profile.avatar,
          googleAccessToken: profile.accessToken,
          googleRefreshToken: profile.refreshToken,
        });
      } else {
        // Create new user
        user = await this.usersService.create({
          email: profile.email,
          name: profile.name,
          googleId: profile.googleId,
          avatar: profile.avatar,
          googleAccessToken: profile.accessToken,
          googleRefreshToken: profile.refreshToken,
        });
      }
    } else {
      // User exists - update tokens (they might have changed)
      user = await this.usersService.update(user.id, {
        googleAccessToken: profile.accessToken,
        googleRefreshToken: profile.refreshToken,
      });
    }

    return user;
  }

  async generateTokens(userId: string, email: string) {
    const payload = { sub: userId, email };
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: await this.usersService.findById(userId),
    };
  }

  /**
   * For demo/development: login without Google OAuth
   */
  async demoLogin(email: string, name: string) {
    let user = await this.usersService.findByEmail(email);

    if (!user) {
      user = await this.usersService.create({
        email,
        name,
      });
    }

    return this.generateTokens(user.id, user.email);
  }
}
