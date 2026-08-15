import { IsOptional, IsString, MinLength } from "class-validator";

export class StartConversationDto {
  @IsString()
  @MinLength(2)
  contactName!: string;

  @IsString()
  @MinLength(8)
  contactPhone!: string;

  @IsOptional()
  @IsString()
  customerId?: string;

  @IsOptional()
  @IsString()
  leadId?: string;
}

export class SendMessageDto {
  @IsString()
  @MinLength(1)
  body!: string;
}

export class SimulateInboundDto {
  @IsString()
  @MinLength(1)
  body!: string;
}
