import { Injectable } from "@nestjs/common";
import { prisma } from "@balao/database";

export type ServiceStatus = {
  name: string;
  status: "ok" | "down";
  detail?: string;
};

@Injectable()
export class HealthService {
  async check(): Promise<{ status: "ok" | "degraded"; services: ServiceStatus[] }> {
    const services: ServiceStatus[] = [];

    try {
      await prisma.$queryRaw`SELECT 1`;
      services.push({ name: "postgres", status: "ok" });
    } catch (error) {
      services.push({
        name: "postgres",
        status: "down",
        detail: error instanceof Error ? error.message : "erro desconhecido",
      });
    }

    const overall = services.every((s) => s.status === "ok") ? "ok" : "degraded";
    return { status: overall, services };
  }
}
