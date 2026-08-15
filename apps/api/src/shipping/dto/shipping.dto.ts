import { IsIn, IsInt, IsOptional, IsString, Min, MinLength } from "class-validator";

const MODES = ["PICKUP", "LOCAL_DELIVERY", "NATIONAL_SHIPPING"] as const;

export class CreateShipmentDto {
  @IsOptional()
  @IsString()
  salesOrderId?: string;

  @IsIn(MODES)
  mode!: (typeof MODES)[number];

  @IsString()
  @MinLength(5)
  destination!: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  costCents?: number;
}

const STATUSES = [
  "PENDING",
  "QUOTED",
  "LABEL_GENERATED",
  "IN_TRANSIT",
  "DELIVERED",
  "FAILED",
  "CANCELLED",
] as const;

export class AddShipmentEventDto {
  @IsIn(STATUSES)
  status!: (typeof STATUSES)[number];

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  trackingCode?: string;
}
