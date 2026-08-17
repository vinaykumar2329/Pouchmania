const { createProduction, getProductions, updateProduction, deleteProduction } = require('../services/productionService');
const Activity = require('../models/Activity');
const { logActivity } = require('../controllers/authController');
const Production = require('../models/Production');

exports.getProductions = async (req, res) => {
  try {
    const { startDate, endDate, workerId, productId } = req.query;
    const query = {};
    if (startDate && endDate) query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    if (workerId) query.workerId = workerId;
    if (productId) query.productId = productId;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [productions, total] = await Promise.all([
      Production.find(query)
        .populate('workerId', 'name')
        .populate('productId', 'name')
        .populate('materialId', 'name unit')
        .populate('createdBy', 'name email')
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit),
      Production.countDocuments(query)
    ]);

    res.json({ data: productions, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createProduction = async (req, res) => {
  try {
    const production = await createProduction(req.body, req.user);
    res.status(201).json(production);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateProduction = async (req, res) => {
  try {
    const production = await updateProduction(req.params.id, req.body, req.user);
    res.json(production);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteProduction = async (req, res) => {
  try {
    await deleteProduction(req.params.id, req.user);
    res.json({ message: 'Production deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
