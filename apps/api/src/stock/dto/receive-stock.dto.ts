import {
  ArrayNotEmpty,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength,
  ValidateIf,
} from "class-validator";

export class ReceiveStockDto {
  @IsString()
  productVariantId!: string;

  @IsString()
  warehouseId!: string;

  @ValidateIf((dto: ReceiveStockDto) => !dto.serials || dto.serials.length === 0)
  @IsInt()
  @Min(1)
  quantity?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  unitCostCents?: number;

  @IsOptional()
  @IsString()
  documentType?: string;

  @IsOptional()
  @IsString()
  documentId?: string;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  serials?: string[];
}

export class ConsumePartDto {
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

  @IsString()
  @MinLength(1)
  serviceOrderId!: string;
}
