import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { prisma } from "@balao/database";
import type { CurrentUserPayload } from "../auth/current-user.decorator";
import { CreateCustomerDto } from "./dto/create-customer.dto";
import { CreateSalesOrderDto, RegisterPaymentDto } from "./dto/create-sales-order.dto";

const INBOUND = new Set(["PURCHASE_IN", "TRANSFER_IN", "RETURN_CUSTOMER"]);
const OUTBOUND = new Set([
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
]);

@Injectable()
export class SalesService {
  listCustomers(tenantId: string) {
    return prisma.customer.findMany({
      where: { tenantId },
      orderBy: { name: "asc" },
    });
  }

  createCustomer(tenantId: string, dto: CreateCustomerDto) {
    return prisma.customer.create({
      data: {
        tenantId,
        name: dto.name,
        kind: dto.kind ?? "INDIVIDUAL",
        document: dto.document,
        email: dto.email,
        phone: dto.phone,
      },
    });
  }

  listOrders(tenantId: string) {
    return prisma.salesOrder.findMany({
      where: { tenantId },
      include: { customer: true, items: true, payments: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async getOrder(tenantId: string, id: string) {
    const order = await prisma.salesOrder.findFirst({
      where: { id, tenantId },
      include: {
        customer: true,
        items: { include: { productVariant: { include: { product: true } } } },
        payments: true,
        refunds: true,
        returns: true,
      },
    });
    if (!order) throw new NotFoundException("Pedido não encontrado");
    return order;
  }

  async createOrder(user: CurrentUserPayload, dto: CreateSalesOrderDto) {
    const subtotalCents = dto.items.reduce(
      (sum, item) => sum + item.unitPriceCents * item.quantity - (item.discountCents ?? 0),
      0
    );
    const discountCents = dto.items.reduce((sum, item) => sum + (item.discountCents ?? 0), 0);
    const shippingCents = dto.shippingCents ?? 0;
    const totalCents = subtotalCents + shippingCents;

    return prisma.salesOrder.create({
      data: {
        tenantId: user.tenantId,
        customerId: dto.customerId,
        sellerId: user.id,
        channel: dto.channel ?? "STORE",
        status: "QUOTE",
        subtotalCents,
        discountCents,
        shippingCents,
        totalCents,
        items: {
          create: dto.items.map((item) => ({
            productVariantId: item.productVariantId,
            quantity: item.quantity,
            unitPriceCents: item.unitPriceCents,
            discountCents: item.discountCents ?? 0,
            totalCents: item.unitPriceCents * item.quantity - (item.discountCents ?? 0),
          })),
        },
      },
      include: { items: true },
    });
  }

  async confirmOrder(user: CurrentUserPayload, id: string) {
    const order = await this.getOrder(user.tenantId, id);
    if (order.status !== "QUOTE" && order.status !== "NEGOTIATION") {
      throw new BadRequestException("Somente orçamentos podem ser confirmados");
    }
    return prisma.salesOrder.update({
      where: { id },
      data: { status: "CONFIRMED" },
    });
  }

  async cancelOrder(user: CurrentUserPayload, id: string) {
    const order = await this.getOrder(user.tenantId, id);
    if (order.status === "DELIVERED" || order.status === "PAID") {
      throw new BadRequestException(
        "Pedidos pagos/entregues exigem devolução, não cancelamento direto"
      );
    }
    return prisma.$transaction(async (tx) => {
      const updated = await tx.salesOrder.update({
        where: { id },
        data: { status: "CANCELLED" },
      });
      await tx.auditLog.create({
        data: {
          tenantId: user.tenantId,
          actorId: user.id,
          action: "cancel",
          entityType: "SalesOrder",
          entityId: id,
        },
      });
      return updated;
    });
  }

  async registerPayment(user: CurrentUserPayload, id: string, dto: RegisterPaymentDto) {
    const order = await this.getOrder(user.tenantId, id);
    if (order.status === "CANCELLED") {
      throw new BadRequestException("Pedido cancelado não recebe pagamento");
    }

    const warehouse = await prisma.warehouse.findFirst({
      where: { tenantId: user.tenantId },
    });
    if (!warehouse) {
      throw new NotFoundException("Nenhum depósito cadastrado");
    }

    return prisma.$transaction(async (tx) => {
      const payment = await tx.payment.create({
        data: {
          tenantId: user.tenantId,
          salesOrderId: id,
          method: dto.method,
          amountCents: dto.amountCents,
          status: "CONFIRMED",
          paidAt: new Date(),
        },
      });

      const paidSoFar = await tx.payment.aggregate({
        where: { salesOrderId: id, status: "CONFIRMED" },
        _sum: { amountCents: true },
      });
      const totalPaid = paidSoFar._sum.amountCents ?? 0;
      const isFullyPaid = totalPaid >= order.totalCents;

      if (isFullyPaid && order.status !== "PAID") {
        // Baixa de estoque (venda) com bloqueio de saldo negativo.
        for (const item of order.items) {
          const movements = await tx.stockMovement.groupBy({
            by: ["type"],
            where: { tenantId: user.tenantId, productVariantId: item.productVariantId },
            _sum: { quantity: true },
          });
          let balance = 0;
          for (const g of movements) {
            const qty = g._sum.quantity ?? 0;
            if (INBOUND.has(g.type)) balance += qty;
            else if (OUTBOUND.has(g.type)) balance -= qty;
          }
          if (balance < item.quantity) {
            throw new ConflictException(
              `Estoque insuficiente para o item (saldo ${balance}, necessário ${item.quantity})`
            );
          }

          await tx.stockMovement.create({
            data: {
              tenantId: user.tenantId,
              warehouseId: warehouse.id,
              productVariantId: item.productVariantId,
              type: "SALE_OUT",
              quantity: item.quantity,
              documentType: "SalesOrder",
              documentId: id,
              userId: user.id,
            },
          });
        }

        await tx.salesOrder.update({ where: { id }, data: { status: "PAID" } });

        await tx.accountReceivable.create({
          data: {
            tenantId: user.tenantId,
            customerId: order.customerId,
            salesOrderId: id,
            description: `Recebimento do pedido ${id}`,
            totalCents: order.totalCents,
            issueDate: new Date(),
            dueDate: new Date(),
            status: "PAID",
            installments: {
              create: {
                tenantId: user.tenantId,
                number: 1,
                amountCents: order.totalCents,
                dueDate: new Date(),
                paidAmountCents: order.totalCents,
                paidAt: new Date(),
                status: "PAID",
              },
            },
          },
        });

        if (order.sellerId) {
          const sellerProfile = await tx.sellerProfile.findUnique({
            where: { userId: order.sellerId },
          });
          const rule = await tx.commissionRule.findFirst({
            where: { tenantId: user.tenantId, validFrom: { lte: new Date() } },
            orderBy: { validFrom: "desc" },
          });
          if (sellerProfile && rule) {
            const percent = rule.percent ? Number(rule.percent) : 0;
            const amountCents = rule.fixedAmountCents ?? Math.round((order.totalCents * percent) / 100);
            await tx.commissionEntry.create({
              data: {
                tenantId: user.tenantId,
                ruleId: rule.id,
                sellerProfileId: sellerProfile.id,
                salesOrderId: id,
                baseAmountCents: order.totalCents,
                amountCents,
                status: "PENDING",
              },
            });
          }
        }

        await tx.auditLog.create({
          data: {
            tenantId: user.tenantId,
            actorId: user.id,
            action: "pay",
            entityType: "SalesOrder",
            entityId: id,
            afterData: { totalPaid },
          },
        });
      }

      return payment;
    });
  }
}
