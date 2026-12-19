import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Category {
  @Prop({ type: Types.ObjectId, ref: 'Vendor', required: true }) vendor: Types.ObjectId;
  @Prop({ required: true, trim: true }) name: string;
  @Prop({ default: 0 }) sortOrder: number;
}
export type CategoryDocument = HydratedDocument<Category>;
export const CategorySchema = SchemaFactory.createForClass(Category);
CategorySchema.index({ vendor: 1, name: 1 }, { unique: true });