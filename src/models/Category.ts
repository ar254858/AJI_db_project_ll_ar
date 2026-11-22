import mongoose, { Schema } from 'mongoose';

export interface ICategory {
  name: string;
}

const categorySchema = new Schema<ICategory>({
  name: { type: String, required: true, unique: true, trim: true }
});

export default mongoose.model<ICategory>('Category', categorySchema);