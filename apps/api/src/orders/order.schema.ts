import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export enum OrderStatus {
  Pending = 'pending',
  Accepted = 'accepted',
  Preparing = 'preparing',
  Ready = 'ready',
  Delivered = 'delivered',
  Rejected = 'rejected',
  Cancelled = 'cancelled',
}

@Schema({ _id: false })
export class OrderItem {
  @Prop({ type: Types.ObjectId, ref: 'MenuItem', required: true }) menuItem: Types.ObjectId;
  @Prop({ required: true }) name: string;      // snapshot
  @Prop({ required: true }) unitPrice: number; // snapshot, kobo
  @Prop({ required: true, min: 1 }) quantity: number;
}
export const OrderItemSchema = SchemaFactory.createForClass(OrderItem);

@Schema({ timestamps: true })
export class Order {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) customer: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Vendor', required: true }) vendor: Types.ObjectId;
  @Prop({ type: [OrderItemSchema], required: true }) items: OrderItem[];
  @Prop({ required: true }) subtotal: number;
  @Prop({ default: 0 }) deliveryFee: number;
  @Prop({ required: true }) total: number;
  @Prop() deliveryAddress?: string;
  @Prop() note?: string;
  @Prop({ type: String, enum: OrderStatus, default: OrderStatus.Pending }) status: OrderStatus;
  @Prop({
    type: {
      provider: String,
      reference: { type: String, unique: true, sparse: true },
      status: { type: String, enum: ['unpaid', 'paid', 'failed'], default: 'unpaid' },
      paidAt: Date,
    },
    _id: false,
    default: () => ({ status: 'unpaid' }),
  })
  payment: { provider?: string; reference?: string; status: string; paidAt?: Date };
  @Prop({ type: [{ status: String, at: Date }], _id: false, default: [] })
  statusHistory: { status: string; at: Date }[];
}
export type OrderDocument = HydratedDocument<Order>;
export const OrderSchema = SchemaFactory.createForClass(Order);
OrderSchema.index({ customer: 1, createdAt: -1 });
OrderSchema.index({ vendor: 1, status: 1, createdAt: -1 });