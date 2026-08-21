require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const workerRoutes = require('./routes/workers');
const productRoutes = require('./routes/products');
const materialRoutes = require('./routes/materials');
const productionRoutes = require('./routes/production');
const salesRoutes = require('./routes/sales');
const expenseRoutes = require('./routes/expenses');
const dashboardRoutes = require('./routes/dashboard');
const reportRoutes = require('./routes/reports');
const settingsRoutes = require('./routes/settings');
const activityRoutes = require('./routes/activities');
const workerProductRateRoutes = require('./routes/workerProductRates');
const { seedAdmin } = require('./controllers/authController');

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI, {
  dbName: 'pouchapp',
  serverSelectionTimeoutMS: 30000,
  socketTimeoutMS: 45000,
})
  .then(async () => {
    console.log('MongoDB connected');
    try {
      await seedAdmin();
    } catch (seedErr) {
      console.error('Error seeding admin:', seedErr.message);
    }
  })
  .catch(err => {
    console.error('MongoDB connection error:', err.message);
    console.error('Make sure MongoDB Atlas allows connections from Render (0.0.0.0/0 or Render IPs)');
    process.exit(1);
  });

app.use('/api/auth', authRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/production', productionRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/worker-product-rates', workerProductRateRoutes);

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON body' });
  }
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
});

const PORT = process.env.PORT || 5002;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
