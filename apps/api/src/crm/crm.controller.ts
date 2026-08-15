import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { SessionGuard } from "../auth/session.guard";
import { CurrentUser, CurrentUserPayload } from "../auth/current-user.decorator";
import { CrmService } from "./crm.service";
import {
  CreateActivityDto,
  CreateCommissionRuleDto,
  CreateLeadDto,
  CreateOpportunityDto,
  CreatePipelineDto,
  LoseOpportunityDto,
  MoveOpportunityDto,
} from "./dto/crm.dto";

@UseGuards(SessionGuard)
@Controller("crm")
export class CrmController {
  constructor(private readonly crmService: CrmService) {}

  @Get("pipelines")
  listPipelines(@CurrentUser() user: CurrentUserPayload) {
    return this.crmService.listPipelines(user.tenantId);
  }

  @Post("pipelines")
  createPipeline(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreatePipelineDto
  ) {
    return this.crmService.createPipeline(user.tenantId, dto);
  }

  @Get("leads")
  listLeads(@CurrentUser() user: CurrentUserPayload) {
    return this.crmService.listLeads(user.tenantId);
  }

  @Post("leads")
  createLead(@CurrentUser() user: CurrentUserPayload, @Body() dto: CreateLeadDto) {
    return this.crmService.createLead(user.tenantId, dto);
  }

  @Get("opportunities")
  listOpportunities(@CurrentUser() user: CurrentUserPayload) {
    return this.crmService.listOpportunities(user.tenantId);
  }

  @Post("opportunities")
  createOpportunity(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateOpportunityDto
  ) {
    return this.crmService.createOpportunity(user, dto);
  }

  @Post("opportunities/:id/move")
  moveOpportunity(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") id: string,
    @Body() dto: MoveOpportunityDto
  ) {
    return this.crmService.moveOpportunity(user.tenantId, id, dto);
  }

  @Post("opportunities/:id/win")
  winOpportunity(@CurrentUser() user: CurrentUserPayload, @Param("id") id: string) {
    return this.crmService.winOpportunity(user.tenantId, id);
  }

  @Post("opportunities/:id/lose")
  loseOpportunity(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") id: string,
    @Body() dto: LoseOpportunityDto
  ) {
    return this.crmService.loseOpportunity(user.tenantId, id, dto);
  }

  @Get("activities")
  listActivities(
    @CurrentUser() user: CurrentUserPayload,
    @Query("opportunityId") opportunityId?: string,
    @Query("leadId") leadId?: string
  ) {
    return this.crmService.listActivities(user.tenantId, opportunityId, leadId);
  }

  @Post("activities")
  createActivity(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateActivityDto
  ) {
    return this.crmService.createActivity(user, dto);
  }

  @Get("commission-rules")
  listCommissionRules(@CurrentUser() user: CurrentUserPayload) {
    return this.crmService.listCommissionRules(user.tenantId);
  }

  @Post("commission-rules")
  createCommissionRule(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateCommissionRuleDto
  ) {
    return this.crmService.createCommissionRule(user.tenantId, dto);
  }

  @Get("commission-entries")
  listCommissionEntries(
    @CurrentUser() user: CurrentUserPayload,
    @Query("sellerProfileId") sellerProfileId?: string
  ) {
    return this.crmService.listCommissionEntries(user.tenantId, sellerProfileId);
  }
}
