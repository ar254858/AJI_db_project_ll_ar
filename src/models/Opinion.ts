import mongoose, { Schema, Document } from 'mongoose';

export interface OpinionI {
  order: mongoose.Types.ObjectId;
  rating: number;
  content: string;
  createdAt: Date;
}

const opinionSchema = new Schema<OpinionI>({
  order: { type: Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<OpinionI>('Opinion', opinionSchema);