import {
  ConflictException, ForbiddenException, Injectable, NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Vendor, VendorDocument, VendorStatus } from './vendor.schema';
import { CreateVendorDto, ListVendorsDto, UpdateVendorDto } from './dto/vendor.dto';

@Injectable()
export class VendorsService {
  constructor(
    @InjectModel(Vendor.name) private model: Model<VendorDocument>,
    private config: ConfigService,
  ) {}

  private slugify(s: string) {
    return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  private async uniqueSlug(name: string) {
    const base = this.slugify(name) || 'vendor';
    let slug = base;
    let i = 1;
    while (await this.model.exists({ slug })) slug = `${base}-${++i}`;
    return slug;
  }

  async create(userId: string, dto: CreateVendorDto) {
    if (await this.model.exists({ owner: userId })) {
      throw new ConflictException('You already have a vendor profile');
    }
    const autoApprove = this.config.get('AUTO_APPROVE_VENDORS') === 'true';
    return this.model.create({
      ...dto,
      owner: userId,
      slug: await this.uniqueSlug(dto.businessName),
      status: autoApprove ? VendorStatus.Approved : VendorStatus.Pending,
    });
  }

  async findMine(userId: string) {
    const vendor = await this.model.findOne({ owner: userId });
    if (!vendor) throw new NotFoundException('No vendor profile yet');
    return vendor;
  }

  async updateMine(userId: string, dto: UpdateVendorDto) {
    const vendor = await this.model.findOneAndUpdate({ owner: userId }, dto, { new: true });
    if (!vendor) throw new NotFoundException('No vendor profile yet');
    return vendor;
  }

  async list({ search, page, limit }: ListVendorsDto) {
    const filter: Record<string, unknown> = { status: VendorStatus.Approved };
    if (search) filter.$text = { $search: search };
    const [items, total] = await Promise.all([
      this.model.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      this.model.countDocuments(filter),
    ]);
    return { items, total, page, pages: Math.ceil(total / limit) };
  }

  async findPublicBySlug(slug: string) {
    const vendor = await this.model.findOne({ slug, status: VendorStatus.Approved });
    if (!vendor) throw new NotFoundException('Vendor not found');
    return vendor;
  }

  /** Used by other modules to find the logged-in vendor's business. */
  async requireByOwner(userId: string) {
    const vendor = await this.model.findOne({ owner: userId });
    if (!vendor) throw new ForbiddenException('Create your vendor profile first');
    return vendor;
  }

  async setStatus(id: string, status: VendorStatus) {
    const vendor = await this.model.findByIdAndUpdate(id, { status }, { new: true });
    if (!vendor) throw new NotFoundException('Vendor not found');
    return vendor;
  }
}