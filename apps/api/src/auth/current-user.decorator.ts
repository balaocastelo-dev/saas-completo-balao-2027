import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { Request } from "express";

export type CurrentUserPayload = {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  roles: string[];
  permissions: string[];
};

export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): CurrentUserPayload => {
    const req = ctx
      .switchToHttp()
      .getRequest<Request & { currentUser: CurrentUserPayload }>();
    return req.currentUser;
  }
);
