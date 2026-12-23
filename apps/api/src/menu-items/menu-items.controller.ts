import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { Auth } from '../auth/auth.decorator';
import { CurrentUser } from '../auth/decorators';
import { ParseObjectIdPipe } from '../common/parse-object-id.pipe';
import { Role } from '../users/user.schema';
import { CreateMenuItemDto, UpdateMenuItemDto } from './dto/menu-item.dto';
import { MenuItemsService } from './menu-items.service';

type AuthUser = { userId: string };

@Controller()
export class MenuItemsController {
  constructor(private items: MenuItemsService) {}

  @Get('vendors/:slug/menu')
  publicMenu(@Param('slug') slug: string) { return this.items.publicMenu(slug); }

  @Auth(Role.Vendor) @Get('menu-items/mine')
  mine(@CurrentUser() u: AuthUser) { return this.items.listMine(u.userId); }

  @Auth(Role.Vendor) @Post('menu-items')
  create(@CurrentUser() u: AuthUser, @Body() dto: CreateMenuItemDto) {
    return this.items.create(u.userId, dto);
  }

  @Auth(Role.Vendor) @Patch('menu-items/:id')
  update(@CurrentUser() u: AuthUser, @Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateMenuItemDto) {
    return this.items.update(u.userId, id, dto);
  }

  @Auth(Role.Vendor) @Delete('menu-items/:id')
  remove(@CurrentUser() u: AuthUser, @Param('id', ParseObjectIdPipe) id: string) {
    return this.items.remove(u.userId, id);
  }
}