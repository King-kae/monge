import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MenuItem, MenuItemDocument } from '../menu-items/menu-items.schema';
import { VendorsService } from '../vendors/vendors.service';
import { Category, CategoryDocument } from './category.schema';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private model: Model<CategoryDocument>,
    @InjectModel(MenuItem.name) private menuItems: Model<MenuItemDocument>,
    private vendors: VendorsService,
  ) {}

  async create(userId: string, dto: CreateCategoryDto) {
    const vendor = await this.vendors.requireByOwner(userId);
    try {
      return await this.model.create({ ...dto, vendor: vendor._id });
    } catch (e: any) {
      if (e?.code === 11000) throw new ConflictException('Category already exists');
      throw e;
    }
  }

  async listMine(userId: string) {
    const vendor = await this.vendors.requireByOwner(userId);
    return this.model.find({ vendor: vendor._id }).sort({ sortOrder: 1, name: 1 });
  }

  async listPublic(slug: string) {
    const vendor = await this.vendors.findPublicBySlug(slug);
    return this.model.find({ vendor: vendor._id }).sort({ sortOrder: 1, name: 1 });
  }

  async update(userId: string, id: string, dto: UpdateCategoryDto) {
    const vendor = await this.vendors.requireByOwner(userId);
    const doc = await this.model.findOneAndUpdate({ _id: id, vendor: vendor._id }, dto, { new: true });
    if (!doc) throw new NotFoundException('Category not found');
    return doc;
  }

  async remove(userId: string, id: string) {
    const vendor = await this.vendors.requireByOwner(userId);
    if (await this.menuItems.exists({ category: id })) {
      throw new ConflictException('Remove or move the menu items in this category first');
    }
    const doc = await this.model.findOneAndDelete({ _id: id, vendor: vendor._id });
    if (!doc) throw new NotFoundException('Category not found');
    return { deleted: true };
  }
}