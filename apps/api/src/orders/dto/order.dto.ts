import { Type } from 'class-transformer';
import {
  ArrayMinSize, IsArray, IsEnum, IsInt, IsMongoId, IsOptional, IsString,
  Max, MaxLength, Min, MinLength, ValidateNested,
} from 'class-validator';
import { OrderStatus } from '../order.schema';

export class OrderItemInput {
  @IsMongoId() menuItemId: string;
  @Type(() => Number) @IsInt() @Min(1) @Max(50) quantity: number;
}

export class CreateOrderDto {
  @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true }) @Type(() => OrderItemInput)
  items: OrderItemInput[];

  @IsString() @MinLength(5) @MaxLength(300) deliveryAddress: string;
  @IsOptional() @IsString() @MaxLength(300) note?: string;
}

export class UpdateOrderStatusDto {
  @IsEnum(OrderStatus) status: OrderStatus;
}

export class ListVendorOrdersDto {
  @IsOptional() @IsEnum(OrderStatus) status?: OrderStatus;
}