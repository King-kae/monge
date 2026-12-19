import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export enum VendorStatus {
  Pending = 'pending',
  Approved = 'approved',
  Suspended = 'suspended',
}

@Schema({ timestamps: true })
export class Vendor {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true }) owner: Types.ObjectId;
  @Prop({ required: true, trim: true }) businessName: string;
  @Prop({ required: true, unique: true, lowercase: true }) slug: string;
  @Prop() description?: string;
  @Prop() logoUrl?: string;
  @Prop() coverUrl?: string;
  @Prop({ type: { street: String, city: String, state: String }, _id: false })
  address?: { street?: string; city?: string; state?: string };
  @Prop({ default: true }) isOpen: boolean;
  @Prop({ type: String, enum: VendorStatus, default: VendorStatus.Pending, index: true })
  status: VendorStatus;
}
export type VendorDocument = HydratedDocument<Vendor>;
export const VendorSchema = SchemaFactory.createForClass(Vendor);
VendorSchema.index({ businessName: 'text', description: 'text' });