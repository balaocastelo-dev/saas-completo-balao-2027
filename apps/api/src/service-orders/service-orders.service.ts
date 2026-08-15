import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@balao/database";
import type { CurrentUserPayload } from "../auth/current-user.decorator";
import { StockService } from "../stock/stock.service";
import {
  ConsumeServicePartDto,
  CreateEquipmentDto,
  CreateEstimateDto,
  CreateServiceOrderDto,
  UpdateServiceOrderStatusDto,
} from "./dto/create-service-order.dto";

@Injectable()
export class ServiceOrdersService {
  constructor(private readonly stockService: StockService) {}

  listEquipments(tenantId: string, customerId?: string) {
    return prisma.equipment.findMany({
      where: { tenantId, ...(customerId ? { customerId } : {}) },
      orderBy: { createdAt: "desc" },
    });
  }

  createEquipment(tenantId: string, dto: CreateEquipmentDto) {
    return prisma.equipment.create({ data: { tenantId, ...dto } });
  }

  listOrders(tenantId: string) {
    return prisma.serviceOrder.findMany({
      where: { tenantId },
      include: { customer: true, equipment: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async getOrder(tenantId: string, id: string) {
    const order = await prisma.serviceOrder.findFirst({
      where: { id, tenantId },
      include: {
        customer: true,
        equipment: true,
        estimates: true,
        parts: { include: { productVariant: { include: { product: true } } } },
        labor: true,
        checklists: true,
      },
    });
    if (!order) throw new NotFoundException("Ordem de serviço não encontrada");
    return order;
  }

  createOrder(user: CurrentUserPayload, dto: CreateServiceOrderDto) {
    return prisma.serviceOrder.create({
      data: {
        tenantId: user.tenantId,
        customerId: dto.customerId,
        equipmentId: dto.equipmentId,
        reportedIssue: dto.reportedIssue,
        priority: dto.priority ?? "NORMAL",
        status: "RECEIVED",
      },
    });
  }

  async updateStatus(user: CurrentUserPayload, id: string, dto: UpdateServiceOrderStatusDto) {
    await this.getOrder(user.tenantId, id);
    const updated = await prisma.serviceOrder.update({
      where: { id },
      data: { status: dto.status, diagnosis: dto.diagnosis, solution: dto.solution },
    });

    await prisma.auditLog.create({
      data: {
        tenantId: user.tenantId,
        actorId: user.id,
        action: "update-status",
        entityType: "ServiceOrder",
        entityId: id,
        afterData: { status: dto.status },
      },
    });

    return updated;
  }

  async createEstimate(user: CurrentUserPayload, id: string, dto: CreateEstimateDto) {
    await this.getOrder(user.tenantId, id);
    return prisma.serviceEstimate.create({
      data: {
        serviceOrderId: id,
        laborCents: dto.laborCents,
        partsCents: dto.partsCents,
        totalCents: dto.laborCents + dto.partsCents,
        status: "SENT",
      },
    });
  }

  async approveEstimate(user: CurrentUserPayload, estimateId: string) {
    const estimate = await prisma.serviceEstimate.findFirst({
      where: { id: estimateId, serviceOrder: { tenantId: user.tenantId } },
    });
    if (!estimate) throw new NotFoundException("Orçamento não encontrado");

    const updated = await prisma.serviceEstimate.update({
      where: { id: estimateId },
      data: { status: "APPROVED", approvedAt: new Date() },
    });

    await prisma.serviceOrder.update({
      where: { id: estimate.serviceOrderId },
      data: { status: "APPROVED" },
    });

    return updated;
  }

  async consumePart(user: CurrentUserPayload, id: string, dto: ConsumeServicePartDto) {
    await this.getOrder(user.tenantId, id);

    const movement = await this.stockService.consumePartInService(user, {
      productVariantId: dto.productVariantId,
      warehouseId: dto.warehouseId,
      serial: dto.serial,
      quantity: dto.quantity,
      serviceOrderId: id,
    });

    return prisma.servicePart.create({
      data: {
        serviceOrderId: id,
        productVariantId: dto.productVariantId,
        quantity: dto.quantity ?? 1,
        unitCostCents: movement.unitCostCents,
        stockMovementId: movement.id,
        serialNumberId: movement.serialNumberId,
      },
    });
  }
}
