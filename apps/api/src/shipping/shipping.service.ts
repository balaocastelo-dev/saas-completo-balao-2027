import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@balao/database";
import type { CurrentUserPayload } from "../auth/current-user.decorator";
import { AddShipmentEventDto, CreateShipmentDto } from "./dto/shipping.dto";

@Injectable()
export class ShippingService {
  listShipments(tenantId: string) {
    return prisma.shipment.findMany({
      where: { tenantId },
      include: { salesOrder: { include: { customer: true } }, events: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async getShipment(tenantId: string, id: string) {
    const shipment = await prisma.shipment.findFirst({
      where: { id, tenantId },
      include: {
        salesOrder: { include: { customer: true } },
        events: { orderBy: { occurredAt: "asc" } },
      },
    });
    if (!shipment) throw new NotFoundException("Remessa não encontrada");
    return shipment;
  }

  async createShipment(user: CurrentUserPayload, dto: CreateShipmentDto) {
    const shipment = await prisma.shipment.create({
      data: {
        tenantId: user.tenantId,
        salesOrderId: dto.salesOrderId,
        mode: dto.mode,
        destination: dto.destination,
        costCents: dto.costCents,
        providerKey: "MANUAL",
        status: "PENDING",
        events: {
          create: { status: "PENDING", description: "Remessa registrada manualmente" },
        },
      },
    });

    await prisma.auditLog.create({
      data: {
        tenantId: user.tenantId,
        actorId: user.id,
        action: "create",
        entityType: "Shipment",
        entityId: shipment.id,
      },
    });

    return shipment;
  }

  async addEvent(user: CurrentUserPayload, id: string, dto: AddShipmentEventDto) {
    await this.getShipment(user.tenantId, id);

    return prisma.$transaction(async (tx) => {
      const event = await tx.shipmentEvent.create({
        data: { shipmentId: id, status: dto.status, description: dto.description },
      });

      await tx.shipment.update({
        where: { id },
        data: {
          status: dto.status,
          trackingCode: dto.trackingCode ?? undefined,
        },
      });

      return event;
    });
  }
}
