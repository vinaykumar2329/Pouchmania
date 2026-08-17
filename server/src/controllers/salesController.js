const { createSale, getSales, updateSale, deleteSale } = require('../services/salesService');
const Activity = require('../models/Activity');
const Sale = require('../models/Sale');

exports.getSales = async (req, res) => {
  try {
    const { startDate, endDate, productId } = req.query;
    const query = {};
    if (startDate && endDate) query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    if (productId) query.productId = productId;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [sales, total] = await Promise.all([
      Sale.find(query)
        .populate('productId', 'name')
        .populate('createdBy', 'name email')
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit),
      Sale.countDocuments(query)
    ]);

    res.json({ data: sales, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createSale = async (req, res) => {
  try {
    const sale = await createSale(req.body, req.user);
    res.status(201).json(sale);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateSale = async (req, res) => {
  try {
    const sale = await updateSale(req.params.id, req.body, req.user);
    res.json(sale);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteSale = async (req, res) => {
  try {
    await deleteSale(req.params.id, req.user);
    res.json({ message: 'Sale deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
