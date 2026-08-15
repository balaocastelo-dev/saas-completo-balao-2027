import { Injectable, UnauthorizedException } from "@nestjs/common";
import { randomBytes, createHash } from "node:crypto";
import { prisma } from "@balao/database";
import { verifyPassword } from "@balao/auth";
import { LoginDto } from "./dto/login.dto";

const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12h

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

@Injectable()
export class AuthService {
  async login(dto: LoginDto, context: { ip?: string; userAgent?: string }) {
    const tenant = await prisma.tenant.findUnique({
      where: { slug: dto.tenantSlug },
    });
    if (!tenant) {
      throw new UnauthorizedException("Credenciais inválidas");
    }

    const user = await prisma.user.findUnique({
      where: { tenantId_email: { tenantId: tenant.id, email: dto.email } },
    });
    if (!user || !user.isActive) {
      throw new UnauthorizedException("Credenciais inválidas");
    }

    const validPassword = await verifyPassword(user.passwordHash, dto.password);
    if (!validPassword) {
      throw new UnauthorizedException("Credenciais inválidas");
    }

    const token = randomBytes(32).toString("hex");
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(token),
        userAgent: context.userAgent,
        ipAddress: context.ip,
        expiresAt: new Date(Date.now() + SESSION_TTL_MS),
      },
    });

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    await prisma.auditLog.create({
      data: {
        tenantId: tenant.id,
        actorId: user.id,
        action: "login",
        entityType: "User",
        entityId: user.id,
      },
    });

    return { token, session, user };
  }

  async logout(token: string) {
    await prisma.session.updateMany({
      where: { tokenHash: hashToken(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async validateSession(token: string) {
    const session = await prisma.session.findUnique({
      where: { tokenHash: hashToken(token) },
      include: {
        user: {
          include: {
            roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } },
          },
        },
      },
    });

    if (!session || session.revokedAt || session.expiresAt < new Date()) {
      return null;
    }

    return session;
  }
}
