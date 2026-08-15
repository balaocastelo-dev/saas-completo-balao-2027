import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { SessionGuard } from "../auth/session.guard";
import { CurrentUser, CurrentUserPayload } from "../auth/current-user.decorator";
import { PurchasingService } from "./purchasing.service";
import { CreateSupplierDto } from "./dto/create-supplier.dto";
import {
  CreatePurchaseOrderDto,
  ReceivePurchaseOrderDto,
} from "./dto/create-purchase-order.dto";

@UseGuards(SessionGuard)
@Controller("purchasing")
export class PurchasingController {
  constructor(private readonly purchasingService: PurchasingService) {}

  @Get("suppliers")
  listSuppliers(@CurrentUser() user: CurrentUserPayload) {
    return this.purchasingService.listSuppliers(user.tenantId);
  }

  @Post("suppliers")
  createSupplier(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateSupplierDto
  ) {
    return this.purchasingService.createSupplier(user.tenantId, dto);
  }

  @Get("orders")
  listOrders(@CurrentUser() user: CurrentUserPayload) {
    return this.purchasingService.listOrders(user.tenantId);
  }

  @Get("orders/:id")
  getOrder(@CurrentUser() user: CurrentUserPayload, @Param("id") id: string) {
    return this.purchasingService.getOrder(user.tenantId, id);
  }

  @Post("orders")
  createOrder(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreatePurchaseOrderDto
  ) {
    return this.purchasingService.createOrder(user, dto);
  }

  @Post("orders/:id/receive")
  receiveOrder(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") id: string,
    @Body() dto: ReceivePurchaseOrderDto
  ) {
    return this.purchasingService.receiveOrder(user, id, dto);
  }
}
