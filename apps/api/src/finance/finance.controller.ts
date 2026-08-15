import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { SessionGuard } from "../auth/session.guard";
import { CurrentUser, CurrentUserPayload } from "../auth/current-user.decorator";
import { FinanceService } from "./finance.service";
import { PayInstallmentDto } from "./dto/pay-installment.dto";

@UseGuards(SessionGuard)
@Controller("finance")
export class FinanceController {
  constructor(private readonly financeService: FinanceService) {}

  @Get("payables")
  listPayables(@CurrentUser() user: CurrentUserPayload) {
    return this.financeService.listPayables(user.tenantId);
  }

  @Get("receivables")
  listReceivables(@CurrentUser() user: CurrentUserPayload) {
    return this.financeService.listReceivables(user.tenantId);
  }

  @Get("summary")
  summary(@CurrentUser() user: CurrentUserPayload) {
    return this.financeService.summary(user.tenantId);
  }

  @Post("installments/:id/pay")
  payInstallment(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") id: string,
    @Body() dto: PayInstallmentDto
  ) {
    return this.financeService.payInstallment(user, id, dto);
  }
}
