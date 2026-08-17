const Activity = require('../models/Activity');

exports.getActivities = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [activities, total] = await Promise.all([
      Activity.find({}).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Activity.countDocuments({})
    ]);
    res.json({ data: activities, total, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
