import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { Auth } from '../auth/auth.decorator';
import { CurrentUser } from '../auth/decorators';
import { ParseObjectIdPipe } from '../common/parse-object-id.pipe';
import { Role } from '../users/user.schema';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';

type AuthUser = { userId: string };

@Controller()
export class CategoriesController {
  constructor(private categories: CategoriesService) {}

  @Get('vendors/:slug/categories')
  listPublic(@Param('slug') slug: string) { return this.categories.listPublic(slug); }

  @Auth(Role.Vendor) @Get('categories/mine')
  listMine(@CurrentUser() u: AuthUser) { return this.categories.listMine(u.userId); }

  @Auth(Role.Vendor) @Post('categories')
  create(@CurrentUser() u: AuthUser, @Body() dto: CreateCategoryDto) {
    return this.categories.create(u.userId, dto);
  }

  @Auth(Role.Vendor) @Patch('categories/:id')
  update(@CurrentUser() u: AuthUser, @Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateCategoryDto) {
    return this.categories.update(u.userId, id, dto);
  }

  @Auth(Role.Vendor) @Delete('categories/:id')
  remove(@CurrentUser() u: AuthUser, @Param('id', ParseObjectIdPipe) id: string) {
    return this.categories.remove(u.userId, id);
  }
}