const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema({
  date: { type: Date, required: true, default: Date.now },
  customerName: { type: String, required: true, trim: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, min: 0 },
  sellingRate: { type: Number, required: true, min: 0 },
  totalAmount: { type: Number, required: true },
  paymentStatus: { type: String, enum: ['PAID', 'PENDING', 'PARTIAL'], default: 'PAID' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Sale', saleSchema);
