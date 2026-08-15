import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from "class-validator";

const PRODUCT_KINDS = ["SIMPLE", "VARIANT", "KIT", "SERVICE", "SEMINOVO"] as const;

export class CreateProductDto {
  @IsString()
  @MinLength(2)
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @IsString()
  brandId?: string;

  @IsOptional()
  @IsIn(PRODUCT_KINDS)
  kind?: (typeof PRODUCT_KINDS)[number];

  @IsOptional()
  @IsBoolean()
  isSerialized?: boolean;

  // Variante inicial (todo produto nasce com pelo menos uma variante vendável).
  @IsString()
  @MinLength(1)
  sku!: string;

  @IsInt()
  @Min(0)
  priceCents!: number;
}
