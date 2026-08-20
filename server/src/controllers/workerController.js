const Worker = require('../models/Worker');
const User = require('../models/User');

exports.getWorkers = async (req, res) => {
  try {
    const workers = await Worker.find().sort({ name: 1 });
    res.json(workers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    let worker = await Worker.findOne({ email: user.email });
    if (!worker) {
      worker = await Worker.findOne({ name: user.name });
    }
    if (!worker) {
      worker = await Worker.create({
        name: user.name,
        email: user.email,
        rateType: 'PER_POUCH',
        status: 'ACTIVE'
      });
    }
    res.json(worker);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createWorker = async (req, res) => {
  try {
    const { name, phone, email, rateType } = req.body;
    const worker = await Worker.create({ name, phone, email, rateType });
    const user = await User.create({
      name,
      email: email || `${phone}@worker.local`,
      password: phone || 'worker123',
      mobile: phone || '0000000000',
      role: 'WORKER'
    });
    res.status(201).json({ worker, user });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateWorker = async (req, res) => {
  try {
    const worker = await Worker.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(worker);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteWorker = async (req, res) => {
  try {
    const worker = await Worker.findById(req.params.id);
    if (!worker) {
      return res.status(404).json({ message: 'Worker not found' });
    }
    await Worker.findByIdAndDelete(req.params.id);
    if (worker.email) {
      await User.findOneAndDelete({ email: worker.email });
    }
    res.json({ message: 'Worker and user deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
