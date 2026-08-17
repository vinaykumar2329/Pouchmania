const mongoose = require('mongoose');

const salesSchema = new mongoose.Schema({
  date: { type: Date, required: true, default: Date.now },
  quantity: { type: Number, required: true },
  sellingRate: { type: Number, required: true },
  total: { type: Number, required: true },
  customerName: { type: String, default: '' },
  notes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Sales', salesSchema);
