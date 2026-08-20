const Worker = require('../models/Worker');
const User = require('../models/User');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransporter({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const generatePassword = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let password = '';
  for (let i = 0; i < 8; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
};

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
    const { name, phone, email, rateType, password } = req.body;
    const worker = await Worker.create({ name, phone, email, rateType });
    const generatedPassword = password || generatePassword();
    const userEmail = email || `${phone}@worker.local`;
    const existingUser = await User.findOne({ email: userEmail });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }
    const user = await User.create({
      name,
      email: userEmail,
      password: generatedPassword,
      mobile: phone || '0000000000',
      role: 'WORKER'
    });
    if (process.env.SMTP_HOST && email) {
      try {
        await transporter.sendMail({
          from: process.env.SMTP_FROM,
          to: email,
          subject: 'Welcome to PouchApp - Your Login Credentials',
          html: `
            <h2>Welcome ${name}!</h2>
            <p>Your worker account has been created by admin. Here are your login credentials:</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Password:</strong> ${generatedPassword}</p>
            <p>Please login at: <a href="http://localhost:5173/worker">http://localhost:5173/worker</a></p>
            <p>Change your password after first login for security.</p>
          `
        });
      } catch (emailErr) {
        console.error('Failed to send email:', emailErr.message);
      }
    }
    res.status(201).json({ worker, user, password: generatedPassword });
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
