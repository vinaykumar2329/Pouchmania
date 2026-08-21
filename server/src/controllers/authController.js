const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Worker = require('../models/Worker');
const Activity = require('../models/Activity');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secretkey', { expiresIn: '30d' });
};

async function logActivity(userId, userName, userRole, action, details = '', metadata = {}) {
  await Activity.create({ userId, userName, userRole, action, details, metadata });
}

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase(), status: 'ACTIVE' });
    if (user && await user.matchPassword(password)) {
      const token = generateToken(user._id);
      await logActivity(user._id, user.name, user.role, 'LOGIN', 'User logged in');
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        token
      });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.register = async (req, res) => {
  try {
    const { name, email, password, mobile, role } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }
    const existingMobile = await User.findOne({ mobile });
    if (existingMobile) {
      return res.status(400).json({ message: 'User already exists with this mobile number' });
    }

    const userRole = role === 'ADMIN' ? 'WORKER' : 'WORKER';

    const user = await User.create({ name, email, password, mobile, role: userRole });
    const token = generateToken(user._id);

    await Worker.create({
      name,
      email,
      rateType: 'PER_POUCH',
      status: 'ACTIVE'
    });

    await logActivity(user._id, user.name, user.role, 'REGISTER', 'User registered');
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      role: user.role,
      token
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.seedAdmin = async () => {
  try {
    const existing = await User.findOne({ email: 'admin@example.com' });
    if (!existing) {
      await User.create({
        name: 'Admin',
        email: 'admin@example.com',
        password: 'Admin@123',
        mobile: '9999999999',
        role: 'ADMIN'
      });
      console.log('Admin seeded: admin@example.com / Admin@123');
    }
  } catch (err) {
    console.error('Error in seedAdmin:', err.message);
  }
};
