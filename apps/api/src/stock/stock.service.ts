import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { prisma, StockMovementType } from "@balao/database";
import type { CurrentUserPayload } from "../auth/current-user.decorator";
import { ReceiveStockDto, ConsumePartDto } from "./dto/receive-stock.dto";

// Sinal de cada tipo de movimento no saldo físico (seção 10 do prompt mestre).
const INBOUND: StockMovementType[] = [
  "PURCHASE_IN",
  "TRANSFER_IN",
  "RETURN_CUSTOMER",
];
const OUTBOUND: StockMovementType[] = [
  "SALE_OUT",
  "TRANSFER_OUT",
  "SERVICE_PART_CONSUMPTION",
  "RETURN_SUPPLIER",
  "LOSS",
  "DAMAGE",
  "DEMO",
  "WARRANTY",
  "CONSIGNMENT",
  "SCRAP",
];

@Injectable()
export class StockService {
  listWarehouses(tenantId: string) {
    return prisma.warehouse.findMany({ where: { tenantId } });
  }

  async getOrCreateDefaultWarehouse(tenantId: string) {
    const existing = await prisma.warehouse.findFirst({
      where: { tenantId, code: "MATRIZ" },
    });
    if (existing) return existing;

    return prisma.warehouse.create({
      data: { tenantId, name: "Depósito Matriz", code: "MATRIZ" },
    });
  }

  async getBalance(tenantId: string, productVariantId: string) {
    const movements = await prisma.stockMovement.groupBy({
      by: ["type"],
      where: { tenantId, productVariantId },
      _sum: { quantity: true },
    });

    let balance = 0;
    for (const group of movements) {
      const qty = group._sum.quantity ?? 0;
      if (INBOUND.includes(group.type)) balance += qty;
      else if (OUTBOUND.includes(group.type)) balance -= qty;
    }
    return balance;
  }

  async receivePurchase(user: CurrentUserPayload, dto: ReceiveStockDto) {
    const variant = await prisma.productVariant.findUnique({
      where: { id: dto.productVariantId },
      include: { product: true },
    });
    if (!variant || variant.product.tenantId !== user.tenantId) {
      throw new NotFoundException("Variante de produto não encontrada");
    }

    const warehouse = await prisma.warehouse.findFirst({
      where: { id: dto.warehouseId, tenantId: user.tenantId },
    });
    if (!warehouse) {
      throw new NotFoundException("Depósito não encontrado");
    }

    if (variant.product.isSerialized) {
      if (!dto.serials || dto.serials.length === 0) {
        throw new BadRequestException(
          "Produto serializado exige a lista de números de série no recebimento"
        );
      }
    } else if (!dto.quantity || dto.quantity < 1) {
      throw new BadRequestException("Informe a quantidade recebida");
    }

    return prisma.$transaction(async (tx) => {
      const movements = [];

      if (dto.serials && dto.serials.length > 0) {
        for (const serial of dto.serials) {
          const existing = await tx.serialNumber.findUnique({
            where: { tenantId_serial: { tenantId: user.tenantId, serial } },
          });
          if (existing) {
            throw new ConflictException(
              `Número de série já cadastrado: ${serial}`
            );
          }

          const serialRecord = await tx.serialNumber.create({
            data: {
              tenantId: user.tenantId,
              productVariantId: variant.id,
              warehouseId: warehouse.id,
              serial,
              status: "IN_STOCK",
            },
          });

          const movement = await tx.stockMovement.create({
            data: {
              tenantId: user.tenantId,
              warehouseId: warehouse.id,
              productVariantId: variant.id,
              serialNumberId: serialRecord.id,
              type: "PURCHASE_IN",
              quantity: 1,
              unitCostCents: dto.unitCostCents,
              documentType: dto.documentType,
              documentId: dto.documentId,
              userId: user.id,
            },
          });
          movements.push(movement);
        }
      } else {
        const movement = await tx.stockMovement.create({
          data: {
            tenantId: user.tenantId,
            warehouseId: warehouse.id,
            productVariantId: variant.id,
            type: "PURCHASE_IN",
            quantity: dto.quantity!,
            unitCostCents: dto.unitCostCents,
            documentType: dto.documentType,
            documentId: dto.documentId,
            userId: user.id,
          },
        });
        movements.push(movement);
      }

      await tx.auditLog.create({
        data: {
          tenantId: user.tenantId,
          actorId: user.id,
          action: "create",
          entityType: "StockMovement",
          entityId: movements[0].id,
          afterData: { type: "PURCHASE_IN", count: movements.length },
        },
      });

      return movements;
    });
  }

  async consumePartInService(user: CurrentUserPayload, dto: ConsumePartDto) {
    const warehouse = await prisma.warehouse.findFirst({
      where: { id: dto.warehouseId, tenantId: user.tenantId },
    });
    if (!warehouse) {
      throw new NotFoundException("Depósito não encontrado");
    }

    return prisma.$transaction(async (tx) => {
      let serialId: string | undefined;

      if (dto.serial) {
        const serialRecord = await tx.serialNumber.findUnique({
          where: { tenantId_serial: { tenantId: user.tenantId, serial: dto.serial } },
        });
        if (!serialRecord || serialRecord.status !== "IN_STOCK") {
          throw new BadRequestException(
            "Serial inexistente ou não disponível em estoque"
          );
        }
        await tx.serialNumber.update({
          where: { id: serialRecord.id },
          data: { status: "IN_SERVICE" },
        });
        serialId = serialRecord.id;
      }

      const movement = await tx.stockMovement.create({
        data: {
          tenantId: user.tenantId,
          warehouseId: warehouse.id,
          productVariantId: dto.productVariantId,
          serialNumberId: serialId,
          type: "SERVICE_PART_CONSUMPTION",
          quantity: dto.quantity ?? 1,
          documentType: "ServiceOrder",
          documentId: dto.serviceOrderId,
          userId: user.id,
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId: user.tenantId,
          actorId: user.id,
          action: "create",
          entityType: "StockMovement",
          entityId: movement.id,
          afterData: { type: "SERVICE_PART_CONSUMPTION", serviceOrderId: dto.serviceOrderId },
        },
      });

      return movement;
    });
  }

  async getSerialHistory(tenantId: string, serial: string) {
    const serialRecord = await prisma.serialNumber.findUnique({
      where: { tenantId_serial: { tenantId, serial } },
      include: {
        productVariant: { include: { product: true } },
        movements: { orderBy: { createdAt: "asc" } },
      },
    });
    if (!serialRecord) {
      throw new NotFoundException("Serial não encontrado");
    }
    return serialRecord;
  }

  listMovements(tenantId: string, productVariantId?: string) {
    return prisma.stockMovement.findMany({
      where: { tenantId, ...(productVariantId ? { productVariantId } : {}) },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  }
}
