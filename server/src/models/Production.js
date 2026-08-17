const mongoose = require('mongoose');

const productionSchema = new mongoose.Schema({
  date: { type: Date, required: true, default: Date.now },
  workerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Worker', required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  materialId: { type: mongoose.Schema.Types.ObjectId, ref: 'Material', default: null },
  materialQuantity: { type: Number, default: 0, min: 0 },
  quantity: { type: Number, required: true, min: 0 },
  labourRate: { type: Number, required: true, min: 0 },
  labourCost: { type: Number, required: true },
  notes: { type: String, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Production', productionSchema);
