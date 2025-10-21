import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(private usersService: UsersService, private jwtService: JwtService) {}

  // Validate username and password
  async validateUser(username: string, pass: string) {
    const user = await this.usersService.findByUsername(username);
    if (!user) return null;

    const valid = await bcrypt.compare(pass, user.password);
    if (valid) return { id: user.id, username: user.username, role: user.role };
    return null;
  }

  // Login — returns only access token
  async login(user: { id: number; username: string; role: string }) {
    const payload = { sub: user.id, username: user.username, role: user.role };
    const accessToken = this.jwtService.sign(payload, {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || '900s',
    });

    return { accessToken };
  }

  // Logout — optional, just return success
  async logout(userId: number) {
    return { ok: true };
  }

  // Refresh tokens — not implemented
  async refreshTokens(refreshToken: string) {
    throw new UnauthorizedException('Refresh tokens not implemented');
  }
}
