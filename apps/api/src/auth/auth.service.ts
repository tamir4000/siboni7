import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { v4 as uuidv4 } from 'uuid';
import type {
  AuthResponse,
  LoginDto,
  RefreshDto,
  RegisterBusinessDto,
  RegisterCustomerDto,
} from '@siboni7/contracts';
import { PrismaService } from '../prisma/prisma.service';

interface JwtAccessPayload {
  sub: string;
  role: 'CUSTOMER' | 'OWNER';
  email: string;
}

interface JwtRefreshPayload {
  sub: string;
  jti: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async registerCustomer(dto: RegisterCustomerDto): Promise<AuthResponse> {
    await this.assertEmailFree(dto.email);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        phone: dto.phone,
        passwordHash: await argon2.hash(dto.password),
        displayName: dto.displayName,
        role: 'CUSTOMER',
      },
    });
    return this.issueTokens(user);
  }

  async registerBusiness(dto: RegisterBusinessDto): Promise<AuthResponse> {
    await this.assertEmailFree(dto.ownerEmail);
    const user = await this.prisma.user.create({
      data: {
        email: dto.ownerEmail,
        phone: dto.ownerPhone,
        passwordHash: await argon2.hash(dto.ownerPassword),
        displayName: dto.ownerDisplayName,
        role: 'OWNER',
      },
    });
    const business = await this.prisma.business.create({
      data: {
        name: dto.businessName,
        ownerId: user.id,
        joinPayload: this.makeJoinPayload(),
      },
    });
    const tokens = await this.issueTokens(user);
    return {
      ...tokens,
      business: { id: business.id, name: business.name },
    };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !(await argon2.verify(user.passwordHash, dto.password))) {
      throw new UnauthorizedException('invalid credentials');
    }
    const tokens = await this.issueTokens(user);
    if (user.role === 'OWNER') {
      const business = await this.prisma.business.findFirst({ where: { ownerId: user.id } });
      if (business) {
        return { ...tokens, business: { id: business.id, name: business.name } };
      }
    }
    return tokens;
  }

  async refresh(dto: RefreshDto): Promise<AuthResponse> {
    const secret = process.env.JWT_REFRESH_SECRET ?? 'dev-refresh-secret-change-me';
    let payload: JwtRefreshPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtRefreshPayload>(dto.refreshToken, { secret });
    } catch {
      throw new UnauthorizedException('invalid refresh token');
    }
    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) throw new UnauthorizedException('user not found');
    const tokens = await this.issueTokens(user);
    if (user.role === 'OWNER') {
      const business = await this.prisma.business.findFirst({ where: { ownerId: user.id } });
      if (business) {
        return { ...tokens, business: { id: business.id, name: business.name } };
      }
    }
    return tokens;
  }

  private async assertEmailFree(email: string): Promise<void> {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException('email already registered');
  }

  private async issueTokens(user: {
    id: string;
    email: string;
    role: 'CUSTOMER' | 'OWNER';
    displayName: string;
  }): Promise<AuthResponse> {
    const accessPayload: JwtAccessPayload = { sub: user.id, role: user.role, email: user.email };
    const refreshPayload: JwtRefreshPayload = { sub: user.id, jti: uuidv4() };
    const accessToken = await this.jwt.signAsync(accessPayload, {
      secret: process.env.JWT_ACCESS_SECRET ?? 'dev-access-secret-change-me',
      expiresIn: process.env.JWT_ACCESS_TTL ?? '900s',
    });
    const refreshToken = await this.jwt.signAsync(refreshPayload, {
      secret: process.env.JWT_REFRESH_SECRET ?? 'dev-refresh-secret-change-me',
      expiresIn: process.env.JWT_REFRESH_TTL ?? '30d',
    });
    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
      },
    };
  }

  private makeJoinPayload(): string {
    return `siboni7:${uuidv4()}`;
  }
}
