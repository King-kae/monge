import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { Auth } from '../auth/auth.decorator';
import { CurrentUser } from '../auth/decorators';
import { ParseObjectIdPipe } from '../common/parse-object-id.pipe';
import { Role } from '../users/user.schema';
import {
  CreateVendorDto, ListVendorsDto, SetStatusDto, UpdateVendorDto,
} from './dto/vendor.dto';
import { VendorsService } from './vendors.service';

type AuthUser = { userId: string };

@Controller('vendors')
export class VendorsController {
  constructor(private vendors: VendorsService) {}

  @Get() list(@Query() q: ListVendorsDto) { return this.vendors.list(q); }

  @Auth(Role.Vendor) @Get('me')
  me(@CurrentUser() u: AuthUser) { return this.vendors.findMine(u.userId); }

  @Auth(Role.Vendor) @Post()
  create(@CurrentUser() u: AuthUser, @Body() dto: CreateVendorDto) {
    return this.vendors.create(u.userId, dto);
  }

  @Auth(Role.Vendor) @Patch('me')
  update(@CurrentUser() u: AuthUser, @Body() dto: UpdateVendorDto) {
    return this.vendors.updateMine(u.userId, dto);
  }

  @Get(':slug') bySlug(@Param('slug') slug: string) { return this.vendors.findPublicBySlug(slug); }

  @Auth(Role.Admin) @Patch(':id/status')
  setStatus(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: SetStatusDto) {
    return this.vendors.setStatus(id, dto.status);
  }
}