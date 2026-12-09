import mongoose, { Schema, Types } from 'mongoose';

export interface OrderItemEmbed {
  product: Types.ObjectId;
  quantity: number;
  unitPrice: number;
}

export interface OrderI {
  createdAt: Date;
  confirmedAt: Date | null;
  status: Types.ObjectId;
  username: string;
  email: string;
  phone: string;
  items: OrderItemEmbed[];
}

const orderItemSchema = new Schema<OrderItemEmbed>({
  product: { 
    type: Schema.Types.ObjectId, 
    ref: 'Product', 
    required: true 
  },
  quantity: { type: Number, required: true },
  unitPrice: { type: Number, required: true } //historyczna cena w trakcie zakupu
}, { _id: false });

const orderSchema = new Schema<OrderI>({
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

export default mongoose.model<OrderI>('Order', orderSchema);