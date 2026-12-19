import { IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import { Role } from '../../users/user.schema';

export class RegisterDto {
  @IsString() @MinLength(2) name: string;
  @IsEmail() email: string;
  @IsString() @MinLength(8) password: string;
  // Admins are never created through public registration
  @IsOptional() @IsIn([Role.Customer, Role.Vendor]) role?: Role;
}

export class LoginDto {
  @IsEmail() email: string;
  @IsString() password: string;
}