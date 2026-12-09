import mongoose, { Schema } from 'mongoose';

export type OrderStatusName = 'NIEZATWIERDZONE' | 'ZATWIERDZONE' | 'ANULOWANE' | 'ZREALIZOWANE';

export interface OrderStatus {
  name: OrderStatusName;
}

const orderStatusSchema = new Schema<OrderStatus>({
  name: {
    type: String,
    required: true,
    unique: true,
    enum: ['NIEZATWIERDZONE', 'ZATWIERDZONE', 'ANULOWANE', 'ZREALIZOWANE']
  }
});

export default mongoose.model<OrderStatus>('OrderStatus', orderStatusSchema);