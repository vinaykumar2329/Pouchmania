const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  unit: { type: String, required: true, default: 'Kg' },
  minimumStock: { type: Number, required: true, default: 0 },
  defaultRate: { type: Number, required: true, default: 0 },
  currentQuantity: { type: Number, required: true, default: 0 },
  status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' }
}, { timestamps: true });

module.exports = mongoose.model('Material', materialSchema);
