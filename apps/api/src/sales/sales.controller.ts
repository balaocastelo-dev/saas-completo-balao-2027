import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { SessionGuard } from "../auth/session.guard";
import { CurrentUser, CurrentUserPayload } from "../auth/current-user.decorator";
import { SalesService } from "./sales.service";
import { CreateCustomerDto } from "./dto/create-customer.dto";
import { CreateSalesOrderDto, RegisterPaymentDto } from "./dto/create-sales-order.dto";

@UseGuards(SessionGuard)
@Controller("sales")
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Get("customers")
  listCustomers(@CurrentUser() user: CurrentUserPayload) {
    return this.salesService.listCustomers(user.tenantId);
  }

  @Post("customers")
  createCustomer(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateCustomerDto
  ) {
    return this.salesService.createCustomer(user.tenantId, dto);
  }

  @Get("orders")
  listOrders(@CurrentUser() user: CurrentUserPayload) {
    return this.salesService.listOrders(user.tenantId);
  }

  @Get("orders/:id")
  getOrder(@CurrentUser() user: CurrentUserPayload, @Param("id") id: string) {
    return this.salesService.getOrder(user.tenantId, id);
  }

  @Post("orders")
  createOrder(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateSalesOrderDto
  ) {
    return this.salesService.createOrder(user, dto);
  }

  @Post("orders/:id/confirm")
  confirmOrder(@CurrentUser() user: CurrentUserPayload, @Param("id") id: string) {
    return this.salesService.confirmOrder(user, id);
  }

  @Post("orders/:id/cancel")
  cancelOrder(@CurrentUser() user: CurrentUserPayload, @Param("id") id: string) {
    return this.salesService.cancelOrder(user, id);
  }

  @Post("orders/:id/payments")
  registerPayment(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") id: string,
    @Body() dto: RegisterPaymentDto
  ) {
    return this.salesService.registerPayment(user, id, dto);
  }
}
