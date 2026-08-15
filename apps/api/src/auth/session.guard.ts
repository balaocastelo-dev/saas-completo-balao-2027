import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request } from "express";
import { AuthService } from "./auth.service";

const SESSION_COOKIE = "balao_session";

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const token = req.cookies?.[SESSION_COOKIE];
    if (!token) {
      throw new UnauthorizedException("Sessão não encontrada");
    }

    const session = await this.authService.validateSession(token);
    if (!session) {
      throw new UnauthorizedException("Sessão inválida ou expirada");
    }

    const permissions = session.user.roles.flatMap((ur) =>
      ur.role.permissions.map((rp) => rp.permission.key)
    );

    (req as Request & { currentUser: unknown }).currentUser = {
      id: session.user.id,
      tenantId: session.user.tenantId,
      name: session.user.name,
      email: session.user.email,
      roles: session.user.roles.map((ur) => ur.role.key),
      permissions: [...new Set(permissions)],
    };

    return true;
  }
}
