const mongoose = require('mongoose');
const StockTransaction = require('../models/StockTransaction');
const Product = require('../models/Product');

async function getCurrentStock(productId, startDate, endDate) {
  const match = { productId: productId ? new mongoose.Types.ObjectId(productId) : { $exists: true } };
  if (startDate || endDate) {
    match.date = {};
    if (startDate) match.date.$gte = new Date(startDate);
    if (endDate) match.date.$lte = new Date(endDate);
  }

  const agg = await StockTransaction.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        total: { $sum: '$quantity' }
      }
    }
  ]);

  return agg[0]?.total || 0;
}

async function createStockTransaction(data) {
  const tx = await StockTransaction.create(data);
  await tx.populate('productId', 'name');
  return tx;
}

async function getStockTransactions(query) {
  const transactions = await StockTransaction.find(query)
    .populate('productId', 'name')
    .populate('createdBy', 'name email')
    .sort({ date: -1 });
  return transactions;
}

async function getStockLedger(productId, startDate, endDate) {
  const query = { productId };
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }
  return await StockTransaction.find(query)
    .populate('createdBy', 'name email')
    .sort({ date: -1 });
}

module.exports = {
  getCurrentStock,
  createStockTransaction,
  getStockTransactions,
  getStockLedger
};
