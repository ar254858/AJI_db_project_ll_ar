import mongoose from 'mongoose';

const orderStatusSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    enum: ['NIEZATWIERDZONE', 'ZATWIERDZONE', 'ANULOWANE', 'ZREALIZOWANE']
  }
});

export default mongoose.model('OrderStatus', orderStatusSchema);