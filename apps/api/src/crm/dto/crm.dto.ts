import { IsIn, IsInt, IsOptional, IsString, Min, MinLength } from "class-validator";

export class CreatePipelineDto {
  @IsString()
  @MinLength(2)
  name!: string;

  @IsOptional()
  @IsString({ each: true })
  stageNames?: string[];
}

export class CreateLeadDto {
  @IsString()
  @MinLength(2)
  name!: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  source?: string;
}

export class CreateOpportunityDto {
  @IsString()
  pipelineId!: string;

  @IsString()
  stageId!: string;

  @IsOptional()
  @IsString()
  leadId?: string;

  @IsOptional()
  @IsString()
  customerId?: string;

  @IsString()
  @MinLength(2)
  title!: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  valueCents?: number;
}

export class MoveOpportunityDto {
  @IsString()
  stageId!: string;
}

export class LoseOpportunityDto {
  @IsOptional()
  @IsString()
  reason?: string;
}

const ACTIVITY_TYPES = ["CALL", "WHATSAPP", "EMAIL", "VISIT", "NOTE", "TASK"] as const;

export class CreateActivityDto {
  @IsOptional()
  @IsString()
  leadId?: string;

  @IsOptional()
  @IsString()
  opportunityId?: string;

  @IsIn(ACTIVITY_TYPES)
  type!: (typeof ACTIVITY_TYPES)[number];

  @IsOptional()
  @IsString()
  notes?: string;
}

const COMMISSION_BASIS = ["REVENUE", "RECEIPT", "PROFIT", "ITEM"] as const;

export class CreateCommissionRuleDto {
  @IsString()
  @MinLength(2)
  name!: string;

  @IsOptional()
  @IsIn(COMMISSION_BASIS)
  basis?: (typeof COMMISSION_BASIS)[number];

  @IsOptional()
  percent?: number;

  @IsOptional()
  @IsInt()
  fixedAmountCents?: number;
}
