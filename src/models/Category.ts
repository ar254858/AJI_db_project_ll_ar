import mongoose, { Schema } from 'mongoose';

export interface Category {
  name: string;
}

const categorySchema = new Schema<Category>({
  name: { 
    type: String, 
    required: true, 
    unique: true, 
    trim: true 
  }
});

export default mongoose.model<Category>('Category', categorySchema);