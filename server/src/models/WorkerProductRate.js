const mongoose = require('mongoose');

const workerProductRateSchema = new mongoose.Schema({
  workerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Worker', required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  rate: { type: Number, required: true, min: 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

workerProductRateSchema.index({ workerId: 1, productId: 1 }, { unique: true });

module.exports = mongoose.model('WorkerProductRate', workerProductRateSchema);
