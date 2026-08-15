import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@balao/database";
import type { CurrentUserPayload } from "../auth/current-user.decorator";
import {
  CreateActivityDto,
  CreateCommissionRuleDto,
  CreateLeadDto,
  CreateOpportunityDto,
  CreatePipelineDto,
  LoseOpportunityDto,
  MoveOpportunityDto,
} from "./dto/crm.dto";

const DEFAULT_STAGES = ["Novo", "Contato", "Proposta", "Negociação", "Fechado"];

@Injectable()
export class CrmService {
  async listPipelines(tenantId: string) {
    return prisma.pipeline.findMany({
      where: { tenantId },
      include: { stages: { orderBy: { order: "asc" } } },
    });
  }

  async createPipeline(tenantId: string, dto: CreatePipelineDto) {
    const stageNames = dto.stageNames?.length ? dto.stageNames : DEFAULT_STAGES;
    return prisma.pipeline.create({
      data: {
        tenantId,
        name: dto.name,
        stages: {
          create: stageNames.map((name, index) => ({ name, order: index })),
        },
      },
      include: { stages: true },
    });
  }

  listLeads(tenantId: string) {
    return prisma.lead.findMany({ where: { tenantId }, orderBy: { createdAt: "desc" } });
  }

  createLead(tenantId: string, dto: CreateLeadDto) {
    return prisma.lead.create({ data: { tenantId, ...dto } });
  }

  listOpportunities(tenantId: string) {
    return prisma.opportunity.findMany({
      where: { tenantId },
      include: { stage: true, pipeline: true, customer: true, lead: true },
      orderBy: { createdAt: "desc" },
    });
  }

  createOpportunity(user: CurrentUserPayload, dto: CreateOpportunityDto) {
    return prisma.opportunity.create({
      data: {
        tenantId: user.tenantId,
        pipelineId: dto.pipelineId,
        stageId: dto.stageId,
        leadId: dto.leadId,
        customerId: dto.customerId,
        ownerId: user.id,
        title: dto.title,
        valueCents: dto.valueCents,
      },
    });
  }

  async moveOpportunity(tenantId: string, id: string, dto: MoveOpportunityDto) {
    const opportunity = await prisma.opportunity.findFirst({ where: { id, tenantId } });
    if (!opportunity) throw new NotFoundException("Oportunidade não encontrada");
    return prisma.opportunity.update({ where: { id }, data: { stageId: dto.stageId } });
  }

  async winOpportunity(tenantId: string, id: string) {
    const opportunity = await prisma.opportunity.findFirst({ where: { id, tenantId } });
    if (!opportunity) throw new NotFoundException("Oportunidade não encontrada");
    return prisma.opportunity.update({ where: { id }, data: { status: "WON" } });
  }

  async loseOpportunity(tenantId: string, id: string, dto: LoseOpportunityDto) {
    const opportunity = await prisma.opportunity.findFirst({ where: { id, tenantId } });
    if (!opportunity) throw new NotFoundException("Oportunidade não encontrada");
    return prisma.opportunity.update({
      where: { id },
      data: { status: "LOST", lostReason: dto.reason },
    });
  }

  listActivities(tenantId: string, opportunityId?: string, leadId?: string) {
    return prisma.activity.findMany({
      where: {
        tenantId,
        ...(opportunityId ? { opportunityId } : {}),
        ...(leadId ? { leadId } : {}),
      },
      orderBy: { createdAt: "desc" },
    });
  }

  createActivity(user: CurrentUserPayload, dto: CreateActivityDto) {
    return prisma.activity.create({
      data: {
        tenantId: user.tenantId,
        userId: user.id,
        leadId: dto.leadId,
        opportunityId: dto.opportunityId,
        type: dto.type,
        notes: dto.notes,
        doneAt: new Date(),
      },
    });
  }

  listCommissionRules(tenantId: string) {
    return prisma.commissionRule.findMany({ where: { tenantId }, orderBy: { validFrom: "desc" } });
  }

  createCommissionRule(tenantId: string, dto: CreateCommissionRuleDto) {
    return prisma.commissionRule.create({
      data: {
        tenantId,
        name: dto.name,
        basis: dto.basis ?? "REVENUE",
        percent: dto.percent,
        fixedAmountCents: dto.fixedAmountCents,
        validFrom: new Date(),
      },
    });
  }

  async listCommissionEntries(tenantId: string, sellerProfileId?: string) {
    return prisma.commissionEntry.findMany({
      where: { tenantId, ...(sellerProfileId ? { sellerProfileId } : {}) },
      include: { rule: true, salesOrder: true },
      orderBy: { createdAt: "desc" },
    });
  }
}
