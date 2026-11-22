import mongoose, { Schema } from 'mongoose';

export type OrderStatusName = 'NIEZATWIERDZONE' | 'ZATWIERDZONE' | 'ANULOWANE' | 'ZREALIZOWANE';

export interface IOrderStatus {
  name: OrderStatusName;
}

const orderStatusSchema = new Schema<IOrderStatus>({
  name: {
    type: String,
    required: true,
    unique: true,
    enum: ['NIEZATWIERDZONE', 'ZATWIERDZONE', 'ANULOWANE', 'ZREALIZOWANE']
  }
});

export default mongoose.model<IOrderStatus>('OrderStatus', orderStatusSchema);