import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { SessionGuard } from "../auth/session.guard";
import { CurrentUser, CurrentUserPayload } from "../auth/current-user.decorator";
import { MarketingService } from "./marketing.service";
import {
  CreateCampaignDto,
  CreateContentItemDto,
  UpdateContentItemDto,
} from "./dto/marketing.dto";

@UseGuards(SessionGuard)
@Controller("marketing")
export class MarketingController {
  constructor(private readonly marketingService: MarketingService) {}

  @Get("campaigns")
  listCampaigns(@CurrentUser() user: CurrentUserPayload) {
    return this.marketingService.listCampaigns(user.tenantId);
  }

  @Post("campaigns")
  createCampaign(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateCampaignDto
  ) {
    return this.marketingService.createCampaign(user.tenantId, dto);
  }

  @Get("content-items")
  listContentItems(@CurrentUser() user: CurrentUserPayload) {
    return this.marketingService.listContentItems(user.tenantId);
  }

  @Post("content-items")
  createContentItem(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateContentItemDto
  ) {
    return this.marketingService.createContentItem(user, dto);
  }

  @Post("content-items/:id/status")
  updateContentItem(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") id: string,
    @Body() dto: UpdateContentItemDto
  ) {
    return this.marketingService.updateContentItem(user.tenantId, id, dto);
  }
}
