import { IsIn, IsInt, IsOptional, IsString, Min, MinLength } from "class-validator";

export class CreateEquipmentDto {
  @IsString()
  customerId!: string;

  @IsString()
  @MinLength(2)
  kind!: string;

  @IsOptional()
  @IsString()
  brand?: string;

  @IsOptional()
  @IsString()
  model?: string;

  @IsOptional()
  @IsString()
  serial?: string;

  @IsOptional()
  @IsString()
  accessories?: string;
}

const PRIORITIES = ["LOW", "NORMAL", "HIGH", "URGENT"] as const;

export class CreateServiceOrderDto {
  @IsString()
  customerId!: string;

  @IsString()
  equipmentId!: string;

  @IsString()
  @MinLength(3)
  reportedIssue!: string;

  @IsOptional()
  @IsIn(PRIORITIES)
  priority?: (typeof PRIORITIES)[number];
}

const STATUSES = [
  "PRE_ATTENDANCE",
  "RECEIVED",
  "TRIAGE",
  "DIAGNOSIS",
  "AWAITING_QUOTE",
  "QUOTE_SENT",
  "APPROVED",
  "REJECTED",
  "AWAITING_PART",
  "IN_REPAIR",
  "TESTING",
  "READY",
  "DELIVERED",
  "WARRANTY_RETURN",
] as const;

export class UpdateServiceOrderStatusDto {
  @IsIn(STATUSES)
  status!: (typeof STATUSES)[number];

  @IsOptional()
  @IsString()
  diagnosis?: string;

  @IsOptional()
  @IsString()
  solution?: string;
}

export class CreateEstimateDto {
  @IsInt()
  @Min(0)
  laborCents!: number;

  @IsInt()
  @Min(0)
  partsCents!: number;
}

export class ConsumeServicePartDto {
  @IsString()
  productVariantId!: string;

  @IsString()
  warehouseId!: string;

  @IsOptional()
  @IsString()
  serial?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  quantity?: number;
}
