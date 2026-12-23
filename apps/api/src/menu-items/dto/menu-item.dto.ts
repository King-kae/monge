import { PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsInt, IsMongoId, IsOptional, IsString, IsUrl, Min, MinLength } from 'class-validator';

export class CreateMenuItemDto {
  @IsMongoId() categoryId: string;
  @IsString() @MinLength(2) name: string;
  @IsOptional() @IsString() description?: string;
  @Type(() => Number) @IsInt() @Min(0) price: number; // in kobo, e.g. ₦2,500 = 250000
  @IsOptional() @IsUrl() imageUrl?: string;
  @IsOptional() @IsBoolean() isAvailable?: boolean;
}
export class UpdateMenuItemDto extends PartialType(CreateMenuItemDto) {}