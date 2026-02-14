import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    email: string;
    name: string;
    googleId?: string;
    avatar?: string;
    googleAccessToken?: string;
    googleRefreshToken?: string;
  }) {
    return this.prisma.user.create({ data });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        googleId: true,
        createdAt: true,
      },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findByGoogleId(googleId: string) {
    return this.prisma.user.findUnique({ where: { googleId } });
  }

  async update(id: string, data: Partial<{
    name: string;
    avatar: string;
    googleId: string;
    googleAccessToken: string;
    googleRefreshToken: string;
  }>) {
    return this.prisma.user.update({
      where: { id },
      data,
    });
  }
}
