require('dotenv').config();
const mongoose = require('mongoose');
const Worker = require('./src/models/Worker');
const User = require('./src/models/User');

async function fix() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pouchapp');
    
    const db = mongoose.connection.db;
    const collection = db.collection('users');
    const indexes = await collection.indexes();
    const usernameIndex = indexes.find(idx => idx.name === 'username_1');
    if (usernameIndex) {
      await collection.dropIndex('username_1');
      console.log('Dropped old username_1 index');
    }

    const workers = await Worker.find({});
    for (const w of workers) {
      const email = w.email || `${w.phone || w.name}@worker.local`;
      const password = w.phone || 'worker123';
      const existing = await User.findOne({ email });
      if (!existing) {
        await User.create({
          name: w.name,
          email,
          password,
          role: 'WORKER'
        });
        console.log(`Created user for ${w.name}: ${email} / ${password}`);
      } else {
        console.log(`User already exists for ${w.name}: ${email}`);
      }
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

fix();
