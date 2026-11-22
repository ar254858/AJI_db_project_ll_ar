import mongoose, { Schema, Types } from 'mongoose';

export interface IOrderItem {
  product: Types.ObjectId;
  quantity: number;
  unitPrice: number;
}

export interface IOrder {
  createdAt: Date;
  confirmedAt: Date | null;
  status: Types.ObjectId;
  username: string;
  email: string;
  phone: string;
  items: IOrderItem[];
}

const orderItemSchema = new Schema<IOrderItem>({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0.01 }
}, { _id: false });

const orderSchema = new Schema<IOrder>({
  createdAt: { type: Date, default: Date.now, required: true },
  confirmedAt: { type: Date, default: null },
  status: {
    type: Schema.Types.ObjectId,
    ref: 'OrderStatus',
    required: true
  },
  username: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  items: { type: [orderItemSchema], required: true }
});

export default mongoose.model<IOrder>('Order', orderSchema);