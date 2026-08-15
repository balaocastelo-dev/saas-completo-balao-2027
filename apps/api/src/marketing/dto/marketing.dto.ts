import { IsIn, IsOptional, IsString, MinLength } from "class-validator";

const CHANNELS = [
  "INSTAGRAM",
  "FACEBOOK",
  "TIKTOK",
  "YOUTUBE",
  "GOOGLE_BUSINESS",
  "OTHER",
] as const;

export class CreateCampaignDto {
  @IsString()
  @MinLength(2)
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class CreateContentItemDto {
  @IsOptional()
  @IsString()
  campaignId?: string;

  @IsIn(CHANNELS)
  channel!: (typeof CHANNELS)[number];

  @IsString()
  @MinLength(3)
  caption!: string;

  @IsOptional()
  @IsString()
  scheduledFor?: string;
}

const STATUSES = [
  "IDEA",
  "DRAFT",
  "REVIEW",
  "APPROVED",
  "SCHEDULED",
  "PUBLISHED",
  "ERROR",
] as const;

export class UpdateContentItemDto {
  @IsIn(STATUSES)
  status!: (typeof STATUSES)[number];

  @IsOptional()
  @IsString()
  publishedUrl?: string;
}
