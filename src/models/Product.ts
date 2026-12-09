import mongoose, { Schema, Types } from 'mongoose';

export interface ProductI {
  name: string;
  description: string;
  unitPrice: number;
  unitWeight: number;
  category: Types.ObjectId;
}

const productSchema = new Schema<ProductI>({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  unitPrice: { type: Number, required: true },
  unitWeight: { type: Number, required: true },
  category: {
    type: Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  }
});

export default mongoose.model<ProductI>('Product', productSchema);