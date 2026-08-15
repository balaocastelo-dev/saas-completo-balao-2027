import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { SessionGuard } from "../auth/session.guard";
import { CurrentUser, CurrentUserPayload } from "../auth/current-user.decorator";
import { StockService } from "./stock.service";
import { ReceiveStockDto, ConsumePartDto } from "./dto/receive-stock.dto";

@UseGuards(SessionGuard)
@Controller("stock")
export class StockController {
  constructor(private readonly stockService: StockService) {}

  @Get("warehouses")
  listWarehouses(@CurrentUser() user: CurrentUserPayload) {
    return this.stockService.listWarehouses(user.tenantId);
  }

  @Get("balance/:productVariantId")
  getBalance(
    @CurrentUser() user: CurrentUserPayload,
    @Param("productVariantId") productVariantId: string
  ) {
    return this.stockService
      .getBalance(user.tenantId, productVariantId)
      .then((balance) => ({ productVariantId, balance }));
  }

  @Get("movements")
  listMovements(
    @CurrentUser() user: CurrentUserPayload,
    @Query("productVariantId") productVariantId?: string
  ) {
    return this.stockService.listMovements(user.tenantId, productVariantId);
  }

  @Get("serials/:serial")
  getSerialHistory(
    @CurrentUser() user: CurrentUserPayload,
    @Param("serial") serial: string
  ) {
    return this.stockService.getSerialHistory(user.tenantId, serial);
  }

  @Post("receive")
  receivePurchase(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: ReceiveStockDto
  ) {
    return this.stockService.receivePurchase(user, dto);
  }

  @Post("consume-part")
  consumePart(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: ConsumePartDto
  ) {
    return this.stockService.consumePartInService(user, dto);
  }
}
