import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  unitPrice: { type: Number, required: true, min: 0.01 },
  unitWeight: { type: Number, required: true, min: 0.01 },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  }
});

export default mongoose.model('Product', productSchema);