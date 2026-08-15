import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@balao/database";
import type { CurrentUserPayload } from "../auth/current-user.decorator";
import {
  CreateCampaignDto,
  CreateContentItemDto,
  UpdateContentItemDto,
} from "./dto/marketing.dto";

@Injectable()
export class MarketingService {
  listCampaigns(tenantId: string) {
    return prisma.campaign.findMany({
      where: { tenantId },
      include: { contentItems: true },
      orderBy: { createdAt: "desc" },
    });
  }

  createCampaign(tenantId: string, dto: CreateCampaignDto) {
    return prisma.campaign.create({ data: { tenantId, ...dto } });
  }

  listContentItems(tenantId: string) {
    return prisma.contentItem.findMany({
      where: { tenantId },
      include: { campaign: true },
      orderBy: { createdAt: "desc" },
    });
  }

  createContentItem(user: CurrentUserPayload, dto: CreateContentItemDto) {
    return prisma.contentItem.create({
      data: {
        tenantId: user.tenantId,
        campaignId: dto.campaignId,
        channel: dto.channel,
        caption: dto.caption,
        scheduledFor: dto.scheduledFor ? new Date(dto.scheduledFor) : undefined,
        ownerId: user.id,
        status: "DRAFT",
      },
    });
  }

  async updateContentItem(tenantId: string, id: string, dto: UpdateContentItemDto) {
    const item = await prisma.contentItem.findFirst({ where: { id, tenantId } });
    if (!item) throw new NotFoundException("Conteúdo não encontrado");

    return prisma.contentItem.update({
      where: { id },
      data: { status: dto.status, publishedUrl: dto.publishedUrl },
    });
  }
}
