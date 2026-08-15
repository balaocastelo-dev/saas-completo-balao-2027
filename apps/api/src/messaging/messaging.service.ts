import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@balao/database";
import type { CurrentUserPayload } from "../auth/current-user.decorator";
import { MockMessagingProvider } from "./messaging-provider";
import { SendMessageDto, SimulateInboundDto, StartConversationDto } from "./dto/messaging.dto";

@Injectable()
export class MessagingService {
  private readonly provider = new MockMessagingProvider();

  async getOrCreateDefaultInbox(tenantId: string) {
    const existing = await prisma.inbox.findFirst({ where: { tenantId } });
    if (existing) return existing;
    return prisma.inbox.create({
      data: { tenantId, name: "WhatsApp Loja (sandbox)", providerMode: "MOCK" },
    });
  }

  listConversations(tenantId: string) {
    return prisma.conversation.findMany({
      where: { tenantId },
      include: { customer: true, lead: true },
      orderBy: { lastMessageAt: "desc" },
    });
  }

  async getConversation(tenantId: string, id: string) {
    const conversation = await prisma.conversation.findFirst({
      where: { id, tenantId },
      include: {
        customer: true,
        lead: true,
        messages: { orderBy: { createdAt: "asc" } },
      },
    });
    if (!conversation) throw new NotFoundException("Conversa não encontrada");
    return conversation;
  }

  async startConversation(user: CurrentUserPayload, dto: StartConversationDto) {
    const inbox = await this.getOrCreateDefaultInbox(user.tenantId);
    return prisma.conversation.create({
      data: {
        tenantId: user.tenantId,
        inboxId: inbox.id,
        contactName: dto.contactName,
        contactPhone: dto.contactPhone,
        customerId: dto.customerId,
        leadId: dto.leadId,
        assignedUserId: user.id,
      },
    });
  }

  async sendMessage(user: CurrentUserPayload, conversationId: string, dto: SendMessageDto) {
    const conversation = await this.getConversation(user.tenantId, conversationId);
    const result = await this.provider.send({ to: conversation.contactPhone, body: dto.body });

    const message = await prisma.message.create({
      data: {
        conversationId,
        direction: "OUTBOUND",
        body: dto.body,
        senderUserId: user.id,
        externalId: result.externalId,
        status: "SENT",
      },
    });

    await prisma.conversation.update({
      where: { id: conversationId },
      data: { lastMessageAt: new Date() },
    });

    return message;
  }

  // Simula o recebimento de uma mensagem do cliente — útil em ambiente sandbox
  // sem credenciais reais da Cloud API (princípio de mock visível do prompt mestre).
  async simulateInbound(tenantId: string, conversationId: string, dto: SimulateInboundDto) {
    const conversation = await this.getConversation(tenantId, conversationId);

    const message = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        direction: "INBOUND",
        body: dto.body,
        status: "DELIVERED",
      },
    });

    await prisma.conversation.update({
      where: { id: conversationId },
      data: { lastMessageAt: new Date(), status: "OPEN" },
    });

    return message;
  }
}
