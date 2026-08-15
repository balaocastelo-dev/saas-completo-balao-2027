import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { SessionGuard } from "../auth/session.guard";
import { CurrentUser, CurrentUserPayload } from "../auth/current-user.decorator";
import { ServiceOrdersService } from "./service-orders.service";
import {
  ConsumeServicePartDto,
  CreateEquipmentDto,
  CreateEstimateDto,
  CreateServiceOrderDto,
  UpdateServiceOrderStatusDto,
} from "./dto/create-service-order.dto";

@UseGuards(SessionGuard)
@Controller("service-orders")
export class ServiceOrdersController {
  constructor(private readonly serviceOrdersService: ServiceOrdersService) {}

  @Get("equipments")
  listEquipments(
    @CurrentUser() user: CurrentUserPayload,
    @Query("customerId") customerId?: string
  ) {
    return this.serviceOrdersService.listEquipments(user.tenantId, customerId);
  }

  @Post("equipments")
  createEquipment(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateEquipmentDto
  ) {
    return this.serviceOrdersService.createEquipment(user.tenantId, dto);
  }

  @Get()
  listOrders(@CurrentUser() user: CurrentUserPayload) {
    return this.serviceOrdersService.listOrders(user.tenantId);
  }

  @Get(":id")
  getOrder(@CurrentUser() user: CurrentUserPayload, @Param("id") id: string) {
    return this.serviceOrdersService.getOrder(user.tenantId, id);
  }

  @Post()
  createOrder(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateServiceOrderDto
  ) {
    return this.serviceOrdersService.createOrder(user, dto);
  }

  @Post(":id/status")
  updateStatus(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") id: string,
    @Body() dto: UpdateServiceOrderStatusDto
  ) {
    return this.serviceOrdersService.updateStatus(user, id, dto);
  }

  @Post(":id/estimates")
  createEstimate(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") id: string,
    @Body() dto: CreateEstimateDto
  ) {
    return this.serviceOrdersService.createEstimate(user, id, dto);
  }

  @Post("estimates/:estimateId/approve")
  approveEstimate(
    @CurrentUser() user: CurrentUserPayload,
    @Param("estimateId") estimateId: string
  ) {
    return this.serviceOrdersService.approveEstimate(user, estimateId);
  }

  @Post(":id/parts")
  consumePart(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") id: string,
    @Body() dto: ConsumeServicePartDto
  ) {
    return this.serviceOrdersService.consumePart(user, id, dto);
  }
}
