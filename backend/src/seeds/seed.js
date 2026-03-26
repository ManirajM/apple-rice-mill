require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Product = require('../models/Product');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/rice_ecommerce';

const products = [
  { name: 'Basmati Premium', variety: 'Basmati', weight: 5, price: 550, stock: 100, description: 'Long grain aromatic basmati rice, perfect for biryanis and pulaos.', available: true },
  { name: 'Basmati Premium', variety: 'Basmati', weight: 10, price: 1050, stock: 80, description: 'Long grain aromatic basmati rice, perfect for biryanis and pulaos.', available: true },
  { name: 'Basmati Premium', variety: 'Basmati', weight: 26, price: 2600, stock: 40, description: 'Long grain aromatic basmati rice, perfect for biryanis and pulaos.', available: true },
  { name: 'Sona Masoori Classic', variety: 'Sona Masoori', weight: 5, price: 280, stock: 150, description: 'Lightweight, aromatic medium-grain rice ideal for everyday cooking.', available: true },
  { name: 'Sona Masoori Classic', variety: 'Sona Masoori', weight: 10, price: 540, stock: 120, description: 'Lightweight, aromatic medium-grain rice ideal for everyday cooking.', available: true },
  { name: 'Sona Masoori Classic', variety: 'Sona Masoori', weight: 26, price: 1350, stock: 60, description: 'Lightweight, aromatic medium-grain rice ideal for everyday cooking.', available: true },
  { name: 'Ponni Boiled Rice', variety: 'Ponni', weight: 5, price: 260, stock: 200, description: 'Soft, fluffy boiled rice, the staple of Tamil Nadu households.', available: true },
  { name: 'Ponni Boiled Rice', variety: 'Ponni', weight: 10, price: 500, stock: 180, description: 'Soft, fluffy boiled rice, the staple of Tamil Nadu households.', available: true },
  { name: 'Ponni Boiled Rice', variety: 'Ponni', weight: 26, price: 1250, stock: 100, description: 'Soft, fluffy boiled rice, the staple of Tamil Nadu households.', available: true },
  { name: 'Brown Rice Organic', variety: 'Brown Rice', weight: 5, price: 420, stock: 50, description: 'Whole grain brown rice, rich in fiber and nutrients.', available: true },
  { name: 'Brown Rice Organic', variety: 'Brown Rice', weight: 10, price: 800, stock: 30, description: 'Whole grain brown rice, rich in fiber and nutrients.', available: true },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await Product.deleteMany({});

    const admin = new User({ name: 'Admin', email: 'applericeadmin@gmail.com', password: 'admin123', phone: '9047371199', role: 'admin', address: { street: 'Ayan kollankondan junction, Rajapalayam road', city: 'Dhalavaipuram, Krishnapuram, Solaicheri', state: 'Tamil Nadu', pincode: '626142' } });
    await admin.save();

    const user = new User({ name: 'Ravi Kumar', email: 'ravi@example.com', password: 'user123', phone: '9876543211', role: 'user', address: { street: '45, Anna Nagar', city: 'Chennai', state: 'Tamil Nadu', pincode: '600040' } });
    await user.save();

    await Product.insertMany(products);

    console.log('Seed data inserted successfully');
    console.log('Admin: applericeadmin@gmail.com / admin123');
    console.log('User: ravi@example.com / user123');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
}

seed();
