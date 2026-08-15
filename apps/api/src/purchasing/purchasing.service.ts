import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@balao/database";
import type { CurrentUserPayload } from "../auth/current-user.decorator";
import { CreateSupplierDto } from "./dto/create-supplier.dto";
import {
  CreatePurchaseOrderDto,
  ReceivePurchaseOrderDto,
} from "./dto/create-purchase-order.dto";

@Injectable()
export class PurchasingService {
  listSuppliers(tenantId: string) {
    return prisma.supplier.findMany({ where: { tenantId }, orderBy: { name: "asc" } });
  }

  createSupplier(tenantId: string, dto: CreateSupplierDto) {
    return prisma.supplier.create({ data: { tenantId, ...dto } });
  }

  listOrders(tenantId: string) {
    return prisma.purchaseOrder.findMany({
      where: { tenantId },
      include: { supplier: true, items: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async getOrder(tenantId: string, id: string) {
    const order = await prisma.purchaseOrder.findFirst({
      where: { id, tenantId },
      include: {
        supplier: true,
        items: { include: { productVariant: { include: { product: true } } } },
        goodsReceipts: true,
      },
    });
    if (!order) throw new NotFoundException("Pedido de compra não encontrado");
    return order;
  }

  async createOrder(user: CurrentUserPayload, dto: CreatePurchaseOrderDto) {
    const subtotalCents = dto.items.reduce(
      (sum, item) => sum + item.unitCostCents * item.quantity,
      0
    );

    return prisma.purchaseOrder.create({
      data: {
        tenantId: user.tenantId,
        supplierId: dto.supplierId,
        status: "ORDERED",
        subtotalCents,
        totalCents: subtotalCents,
        items: {
          create: dto.items.map((item) => ({
            productVariantId: item.productVariantId,
            quantity: item.quantity,
            unitCostCents: item.unitCostCents,
          })),
        },
      },
      include: { items: true },
    });
  }

  async receiveOrder(user: CurrentUserPayload, id: string, dto: ReceivePurchaseOrderDto) {
    const order = await this.getOrder(user.tenantId, id);
    if (order.status === "CANCELLED" || order.status === "RECEIVED") {
      throw new BadRequestException("Pedido não pode mais receber itens");
    }

    const warehouse = await prisma.warehouse.findFirst({ where: { tenantId: user.tenantId } });
    if (!warehouse) throw new NotFoundException("Nenhum depósito cadastrado");

    return prisma.$transaction(async (tx) => {
      const receipt = await tx.goodsReceipt.create({
        data: { purchaseOrderId: id, receivedById: user.id },
      });

      for (const received of dto.items) {
        const orderItem = order.items.find(
          (i) => i.productVariantId === received.productVariantId
        );
        if (!orderItem) {
          throw new BadRequestException("Item não pertence a este pedido de compra");
        }

        await tx.stockMovement.create({
          data: {
            tenantId: user.tenantId,
            warehouseId: warehouse.id,
            productVariantId: received.productVariantId,
            type: "PURCHASE_IN",
            quantity: received.quantity,
            unitCostCents: received.unitCostCents,
            documentType: "PurchaseOrder",
            documentId: id,
            userId: user.id,
          },
        });

        await tx.purchaseOrderItem.update({
          where: { id: orderItem.id },
          data: { receivedQuantity: { increment: received.quantity } },
        });
      }

      const items = await tx.purchaseOrderItem.findMany({ where: { purchaseOrderId: id } });
      const fullyReceived = items.every((i) => i.receivedQuantity >= i.quantity);
      const partiallyReceived = items.some((i) => i.receivedQuantity > 0);

      const newStatus = fullyReceived
        ? "RECEIVED"
        : partiallyReceived
          ? "PARTIALLY_RECEIVED"
          : order.status;

      await tx.purchaseOrder.update({ where: { id }, data: { status: newStatus } });

      if (fullyReceived) {
        await tx.accountPayable.create({
          data: {
            tenantId: user.tenantId,
            supplierId: order.supplierId,
            purchaseOrderId: id,
            description: `Compra ${id} — ${order.supplier.name}`,
            totalCents: order.totalCents,
            issueDate: new Date(),
            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            status: "APPROVED",
            installments: {
              create: {
                tenantId: user.tenantId,
                number: 1,
                amountCents: order.totalCents,
                dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                status: "APPROVED",
              },
            },
          },
        });
      }

      await tx.auditLog.create({
        data: {
          tenantId: user.tenantId,
          actorId: user.id,
          action: "receive",
          entityType: "PurchaseOrder",
          entityId: id,
          afterData: { status: newStatus },
        },
      });

      return receipt;
    });
  }
}
