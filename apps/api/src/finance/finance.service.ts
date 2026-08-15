import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@balao/database";
import type { CurrentUserPayload } from "../auth/current-user.decorator";
import { PayInstallmentDto } from "./dto/pay-installment.dto";

@Injectable()
export class FinanceService {
  listPayables(tenantId: string) {
    return prisma.accountPayable.findMany({
      where: { tenantId },
      include: { supplier: true, installments: true },
      orderBy: { dueDate: "asc" },
    });
  }

  listReceivables(tenantId: string) {
    return prisma.accountReceivable.findMany({
      where: { tenantId },
      include: { customer: true, installments: true },
      orderBy: { dueDate: "asc" },
    });
  }

  async summary(tenantId: string) {
    const [payableOpen, receivableOpen] = await Promise.all([
      prisma.accountPayable.aggregate({
        where: { tenantId, status: { in: ["PLANNED", "APPROVED", "PARTIALLY_PAID", "OVERDUE"] } },
        _sum: { totalCents: true },
      }),
      prisma.accountReceivable.aggregate({
        where: { tenantId, status: { in: ["PLANNED", "APPROVED", "PARTIALLY_PAID", "OVERDUE"] } },
        _sum: { totalCents: true },
      }),
    ]);

    return {
      openPayableCents: payableOpen._sum.totalCents ?? 0,
      openReceivableCents: receivableOpen._sum.totalCents ?? 0,
    };
  }

  async payInstallment(user: CurrentUserPayload, installmentId: string, dto: PayInstallmentDto) {
    const installment = await prisma.installment.findFirst({
      where: { id: installmentId, tenantId: user.tenantId },
    });
    if (!installment) throw new NotFoundException("Parcela não encontrada");
    if (installment.status === "PAID") {
      throw new BadRequestException("Parcela já quitada");
    }

    return prisma.$transaction(async (tx) => {
      const paidAmountCents = installment.paidAmountCents + dto.amountCents;
      const status = paidAmountCents >= installment.amountCents ? "PAID" : "PARTIALLY_PAID";

      const updated = await tx.installment.update({
        where: { id: installmentId },
        data: { paidAmountCents, status, paidAt: status === "PAID" ? new Date() : undefined },
      });

      if (installment.accountPayableId) {
        await tx.accountPayable.update({
          where: { id: installment.accountPayableId },
          data: { status },
        });
      }
      if (installment.accountReceivableId) {
        await tx.accountReceivable.update({
          where: { id: installment.accountReceivableId },
          data: { status },
        });
      }

      await tx.financialTransaction.create({
        data: {
          tenantId: user.tenantId,
          installmentId,
          type: installment.accountPayableId ? "OUTFLOW" : "INFLOW",
          amountCents: dto.amountCents,
          description: `Baixa da parcela ${installmentId}`,
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId: user.tenantId,
          actorId: user.id,
          action: "pay",
          entityType: "Installment",
          entityId: installmentId,
          afterData: { paidAmountCents, status },
        },
      });

      return updated;
    });
  }
}
