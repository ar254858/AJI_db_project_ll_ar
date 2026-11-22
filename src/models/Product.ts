import mongoose, { Schema, Types } from 'mongoose';

export interface IProduct {
  name: string;
  description: string;
  unitPrice: number;
  unitWeight: number;
  category: Types.ObjectId;
}

const productSchema = new Schema<IProduct>({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  unitPrice: { type: Number, required: true, min: 0.01 },
  unitWeight: { type: Number, required: true, min: 0.01 },
  category: {
    type: Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  }
});

export default mongoose.model<IProduct>('Product', productSchema);