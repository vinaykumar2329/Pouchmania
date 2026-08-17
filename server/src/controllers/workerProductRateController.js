const WorkerProductRate = require('../models/WorkerProductRate');

exports.getRates = async (req, res) => {
  try {
    const { workerId, productId } = req.query;
    const query = {};
    if (workerId) query.workerId = workerId;
    if (productId) query.productId = productId;

    const rates = await WorkerProductRate.find(query)
      .populate('workerId', 'name')
      .populate('productId', 'name')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(rates);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createRate = async (req, res) => {
  try {
    const { workerId, productId, rate } = req.body;
    const existing = await WorkerProductRate.findOne({ workerId, productId });
    if (existing) {
      return res.status(400).json({ message: 'Rate already exists for this worker and product' });
    }
    const rateDoc = await WorkerProductRate.create({ workerId, productId, rate, createdBy: req.user._id });
    await rateDoc.populate('workerId', 'name');
    await rateDoc.populate('productId', 'name');
    res.status(201).json(rateDoc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateRate = async (req, res) => {
  try {
    const { rate } = req.body;
    const rateDoc = await WorkerProductRate.findByIdAndUpdate(req.params.id, { rate }, { new: true })
      .populate('workerId', 'name')
      .populate('productId', 'name')
      .populate('createdBy', 'name email');
    res.json(rateDoc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteRate = async (req, res) => {
  try {
    await WorkerProductRate.findByIdAndDelete(req.params.id);
    res.json({ message: 'Rate deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
