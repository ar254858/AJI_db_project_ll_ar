import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0.01 } // Cena zamrożona z chwili zakupu
}, { _id: false });

const orderSchema = new mongoose.Schema({
  createdAt: { type: Date, default: Date.now, required: true },
  confirmedAt: { type: Date, default: null },
  status: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'OrderStatus',
    required: true
  },
  username: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  items: { type: [orderItemSchema], required: true }
});

export default mongoose.model('Order', orderSchema);