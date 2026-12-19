import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: true })
export class MenuItem {
  @Prop({ type: Types.ObjectId, ref: 'Vendor', required: true }) vendor: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Category', required: true }) category: Types.ObjectId;
  @Prop({ required: true, trim: true }) name: string;
  @Prop() description?: string;
  @Prop({ required: true, min: 0 }) price: number; // integer, in kobo
  @Prop() imageUrl?: string;
  @Prop({ default: true }) isAvailable: boolean;
}
export type MenuItemDocument = HydratedDocument<MenuItem>;
export const MenuItemSchema = SchemaFactory.createForClass(MenuItem);
MenuItemSchema.index({ vendor: 1, category: 1 });
MenuItemSchema.index({ vendor: 1, isAvailable: 1 });