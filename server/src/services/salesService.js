const Sale = require('../models/Sale');
const Product = require('../models/Product');
const { createStockTransaction, getCurrentStock } = require('./stockService');

async function createSale(data, user) {
  const product = await Product.findById(data.productId);
  if (!product) {
    throw new Error('Invalid product selected');
  }

  const availableStock = await getCurrentStock(data.productId);
  if (data.quantity > availableStock) {
    throw new Error(`Insufficient stock. Available: ${availableStock} ${product.unit}`);
  }

  const totalAmount = data.quantity * data.sellingRate;

  const sale = await Sale.create({
    ...data,
    totalAmount,
    createdBy: user._id
  });

  await createStockTransaction({
    type: 'SALE',
    productId: data.productId,
    quantity: -data.quantity,
    referenceType: 'SALE',
    referenceId: sale._id,
    date: data.date,
    notes: data.notes || '',
    createdBy: user._id
  });

  await sale.populate('productId', 'name');
  await sale.populate('createdBy', 'name email');

  return sale;
}

async function getSales(query) {
  return await Sale.find(query)
    .populate('productId', 'name')
    .populate('createdBy', 'name email')
    .sort({ date: -1 });
}

async function updateSale(id, data, user) {
  const existing = await Sale.findById(id);
  if (!existing) throw new Error('Sale not found');

  await createStockTransaction({
    type: 'ADJUSTMENT',
    productId: existing.productId,
    quantity: existing.quantity,
    referenceType: 'SALE',
    referenceId: existing._id,
    date: new Date(),
    notes: `Reversed due to sale update`,
    createdBy: user._id
  });

  const product = await Product.findById(data.productId || existing.productId);
  const quantity = data.quantity || existing.quantity;
  const sellingRate = data.sellingRate || existing.sellingRate;
  const totalAmount = quantity * sellingRate;

  const updated = await Sale.findByIdAndUpdate(
    id,
    {
      ...data,
      sellingRate,
      totalAmount,
      createdBy: user._id
    },
    { new: true }
  );

  await createStockTransaction({
    type: 'SALE',
    productId: updated.productId,
    quantity: -quantity,
    referenceType: 'SALE',
    referenceId: updated._id,
    date: data.date || updated.date,
    notes: data.notes || updated.notes,
    createdBy: user._id
  });

  await updated.populate('productId', 'name');
  await updated.populate('createdBy', 'name email');

  return updated;
}

async function deleteSale(id, user) {
  const existing = await Sale.findById(id);
  if (!existing) throw new Error('Sale not found');

  await createStockTransaction({
    type: 'ADJUSTMENT',
    productId: existing.productId,
    quantity: existing.quantity,
    referenceType: 'SALE',
    referenceId: existing._id,
    date: new Date(),
    notes: `Reversed due to sale deletion`,
    createdBy: user._id
  });

  await Sale.findByIdAndDelete(id);
}

module.exports = {
  createSale,
  getSales,
  updateSale,
  deleteSale
};
