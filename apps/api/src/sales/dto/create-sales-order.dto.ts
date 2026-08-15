import { Type } from "class-transformer";
import {
  ArrayNotEmpty,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from "class-validator";

const CHANNELS = ["STORE", "SITE", "WHATSAPP", "PHONE", "OTHER"] as const;

export class SalesOrderItemDto {
  @IsString()
  productVariantId!: string;

  @IsInt()
  @Min(1)
  quantity!: number;

  @IsInt()
  @Min(0)
  unitPriceCents!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  discountCents?: number;
}

export class CreateSalesOrderDto {
  @IsOptional()
  @IsString()
  customerId?: string;

  @IsOptional()
  @IsIn(CHANNELS)
  channel?: (typeof CHANNELS)[number];

  @IsOptional()
  @IsInt()
  @Min(0)
  shippingCents?: number;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => SalesOrderItemDto)
  items!: SalesOrderItemDto[];
}

export class RegisterPaymentDto {
  @IsIn(["PIX", "CASH", "CARD", "INVOICE", "MANUAL"])
  method!: "PIX" | "CASH" | "CARD" | "INVOICE" | "MANUAL";

  @IsInt()
  @Min(1)
  amountCents!: number;
}
