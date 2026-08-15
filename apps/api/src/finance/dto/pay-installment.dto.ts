import { IsInt, Min } from "class-validator";

export class PayInstallmentDto {
  @IsInt()
  @Min(1)
  amountCents!: number;
}
