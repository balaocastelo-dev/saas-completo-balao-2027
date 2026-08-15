import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { SessionGuard } from "../auth/session.guard";
import { CurrentUser, CurrentUserPayload } from "../auth/current-user.decorator";
import { ShippingService } from "./shipping.service";
import { AddShipmentEventDto, CreateShipmentDto } from "./dto/shipping.dto";

@UseGuards(SessionGuard)
@Controller("shipping")
export class ShippingController {
  constructor(private readonly shippingService: ShippingService) {}

  @Get("shipments")
  listShipments(@CurrentUser() user: CurrentUserPayload) {
    return this.shippingService.listShipments(user.tenantId);
  }

  @Get("shipments/:id")
  getShipment(@CurrentUser() user: CurrentUserPayload, @Param("id") id: string) {
    return this.shippingService.getShipment(user.tenantId, id);
  }

  @Post("shipments")
  createShipment(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateShipmentDto
  ) {
    return this.shippingService.createShipment(user, dto);
  }

  @Post("shipments/:id/events")
  addEvent(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") id: string,
    @Body() dto: AddShipmentEventDto
  ) {
    return this.shippingService.addEvent(user, id, dto);
  }
}
