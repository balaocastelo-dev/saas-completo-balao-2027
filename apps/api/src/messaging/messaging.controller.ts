import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { SessionGuard } from "../auth/session.guard";
import { CurrentUser, CurrentUserPayload } from "../auth/current-user.decorator";
import { MessagingService } from "./messaging.service";
import { SendMessageDto, SimulateInboundDto, StartConversationDto } from "./dto/messaging.dto";

@UseGuards(SessionGuard)
@Controller("messaging")
export class MessagingController {
  constructor(private readonly messagingService: MessagingService) {}

  @Get("conversations")
  listConversations(@CurrentUser() user: CurrentUserPayload) {
    return this.messagingService.listConversations(user.tenantId);
  }

  @Get("conversations/:id")
  getConversation(@CurrentUser() user: CurrentUserPayload, @Param("id") id: string) {
    return this.messagingService.getConversation(user.tenantId, id);
  }

  @Post("conversations")
  startConversation(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: StartConversationDto
  ) {
    return this.messagingService.startConversation(user, dto);
  }

  @Post("conversations/:id/messages")
  sendMessage(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") id: string,
    @Body() dto: SendMessageDto
  ) {
    return this.messagingService.sendMessage(user, id, dto);
  }

  @Post("conversations/:id/simulate-inbound")
  simulateInbound(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") id: string,
    @Body() dto: SimulateInboundDto
  ) {
    return this.messagingService.simulateInbound(user.tenantId, id, dto);
  }
}
