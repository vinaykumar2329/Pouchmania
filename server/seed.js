require('dotenv').config();
const mongoose = require('mongoose');
const Worker = require('./src/models/Worker');
const Product = require('./src/models/Product');
const Material = require('./src/models/Material');
const User = require('./src/models/User');
const { seedAdmin } = require('./src/controllers/authController');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pouchapp');
    await seedAdmin();

    const workers = [
      { name: 'Worker 1', phone: '9999999991', rateType: 'PER_POUCH' },
      { name: 'Worker 2', phone: '9999999992', rateType: 'PER_POUCH' }
    ];

    for (const w of workers) {
      const existingWorker = await Worker.findOne({ name: w.name });
      if (!existingWorker) {
        const worker = await Worker.create(w);
        const existingUser = await User.findOne({ email: w.phone ? `${w.phone}@worker.local` : `${w.name}@worker.local` });
        if (!existingUser) {
          await User.create({
            name: w.name,
            email: w.phone ? `${w.phone}@worker.local` : `${w.name}@worker.local`,
            password: w.phone || 'worker123',
            role: 'WORKER'
          });
          console.log(`Seeded worker user: ${w.name} / ${w.phone || 'worker123'}`);
        }
        console.log(`Seeded worker: ${w.name}`);
      }
    }

    const products = [
      { name: 'Small Pouch', unit: 'Pieces', sellingPrice: 3 },
      { name: 'Medium Pouch', unit: 'Pieces', sellingPrice: 5 },
      { name: 'Large Pouch', unit: 'Pieces', sellingPrice: 8 }
    ];

    for (const p of products) {
      const existing = await Product.findOne({ name: p.name });
      if (!existing) {
        await Product.create(p);
        console.log(`Seeded product: ${p.name}`);
      }
    }

    const materials = [
      { name: 'Plastic Granules', unit: 'Kg', minimumStock: 100, defaultRate: 50, currentQuantity: 200 },
      { name: 'Color Pigment', unit: 'Kg', minimumStock: 20, defaultRate: 120, currentQuantity: 50 },
      { name: 'Roll Film', unit: 'Roll', minimumStock: 10, defaultRate: 200, currentQuantity: 25 },
      { name: 'Ink', unit: 'Liter', minimumStock: 5, defaultRate: 300, currentQuantity: 10 }
    ];

    for (const m of materials) {
      const existing = await Material.findOne({ name: m.name });
      if (!existing) {
        await Material.create(m);
        console.log(`Seeded material: ${m.name}`);
      }
    }

    console.log('Seed completed');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
