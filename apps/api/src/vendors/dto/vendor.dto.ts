import { PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean, IsEnum, IsInt, IsOptional, IsString, IsUrl, Max, Min, MinLength, ValidateNested,
} from 'class-validator';
import { VendorStatus } from '../vendor.schema';

class AddressDto {
  @IsOptional() @IsString() street?: string;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() state?: string;
}

export class CreateVendorDto {
  @IsString() @MinLength(2) businessName: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsUrl() logoUrl?: string;
  @IsOptional() @IsUrl() coverUrl?: string;
  @IsOptional() @ValidateNested() @Type(() => AddressDto) address?: AddressDto;
}

export class UpdateVendorDto extends PartialType(CreateVendorDto) {
  @IsOptional() @IsBoolean() isOpen?: boolean;
}

export class ListVendorsDto {
  @IsOptional() @IsString() search?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page: number = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50) limit: number = 12;
}

export class SetStatusDto {
  @IsEnum(VendorStatus) status: VendorStatus;
}