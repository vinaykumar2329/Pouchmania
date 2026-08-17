const mongoose = require('mongoose');

const stockTransactionSchema = new mongoose.Schema({
  type: { type: String, enum: ['OPENING', 'PRODUCTION', 'SALE', 'ADJUSTMENT'], required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true },
  referenceType: { type: String, enum: ['PRODUCTION', 'SALE', 'SETTINGS', 'MANUAL'], required: true },
  referenceId: { type: mongoose.Schema.Types.ObjectId, required: true },
  date: { type: Date, required: true, default: Date.now },
  notes: { type: String, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('StockTransaction', stockTransactionSchema);
