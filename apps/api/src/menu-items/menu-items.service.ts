import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category, CategoryDocument } from '../categories/category.schema';
import { VendorsService } from '../vendors/vendors.service';
import { CreateMenuItemDto, UpdateMenuItemDto } from './dto/menu-item.dto';
import { MenuItem, MenuItemDocument } from './menu-items.schema';

@Injectable()
export class MenuItemsService {
  constructor(
    @InjectModel(MenuItem.name) private model: Model<MenuItemDocument>,
    @InjectModel(Category.name) private categories: Model<CategoryDocument>,
    private vendors: VendorsService,
  ) {}

  private async assertOwnCategory(categoryId: string, vendorId: CategoryDocument['vendor']) {
    if (!(await this.categories.exists({ _id: categoryId, vendor: vendorId }))) {
      throw new BadRequestException('Category not found');
    }
  }

  async create(userId: string, dto: CreateMenuItemDto) {
    const vendor = await this.vendors.requireByOwner(userId);
    await this.assertOwnCategory(dto.categoryId, vendor._id);
    const { categoryId, ...rest } = dto;
    return this.model.create({ ...rest, category: categoryId, vendor: vendor._id });
  }

  async listMine(userId: string) {
    const vendor = await this.vendors.requireByOwner(userId);
    return this.model.find({ vendor: vendor._id }).populate('category', 'name').sort({ name: 1 });
  }

  async update(userId: string, id: string, dto: UpdateMenuItemDto) {
    const vendor = await this.vendors.requireByOwner(userId);
    const { categoryId, ...rest } = dto;
    const update: Record<string, unknown> = { ...rest };
    if (categoryId) {
      await this.assertOwnCategory(categoryId, vendor._id);
      update.category = categoryId;
    }
    const doc = await this.model.findOneAndUpdate({ _id: id, vendor: vendor._id }, update, { new: true });
    if (!doc) throw new NotFoundException('Menu item not found');
    return doc;
  }

  async remove(userId: string, id: string) {
    const vendor = await this.vendors.requireByOwner(userId);
    const doc = await this.model.findOneAndDelete({ _id: id, vendor: vendor._id });
    if (!doc) throw new NotFoundException('Menu item not found');
    return { deleted: true };
  }

  /** Public menu, grouped by category, available items only. */
  async publicMenu(slug: string) {
    const vendor = await this.vendors.findPublicBySlug(slug);
    const [cats, items] = await Promise.all([
      this.categories.find({ vendor: vendor._id }).sort({ sortOrder: 1, name: 1 }).lean(),
      this.model.find({ vendor: vendor._id, isAvailable: true }).sort({ name: 1 }).lean(),
    ]);
    return cats
      .map((c) => ({
        category: c,
        items: items.filter((i) => String(i.category) === String(c._id)),
      }))
      .filter((g) => g.items.length > 0);
  }
}