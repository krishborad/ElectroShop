require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Order = require('../models/Order');

const productsData = [
  {
    title: 'Premium Wireless Headphones',
    price: 199.99,
    description: 'Over-ear wireless headphones with active noise cancellation, deep bass, and 40-hour battery life. Includes charging cable and travel case.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
    category: 'Electronics',
    rating: 4.8,
    reviewCount: 124,
    stock: 15,
  },
  {
    title: 'Minimalist Leather Watch',
    price: 129.50,
    description: 'A sleek, classic design quartz watch with a genuine brown leather strap and water resistance up to 50 meters.',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
    category: 'Fashion',
    rating: 4.6,
    reviewCount: 88,
    stock: 8,
  },
  {
    title: 'Ergonomic Office Chair',
    price: 249.00,
    description: 'High-back desk chair with adjustable lumbar support, 3D armrests, and breathable mesh back for all-day working comfort.',
    image: 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=500',
    category: 'Home & Office',
    rating: 4.5,
    reviewCount: 52,
    stock: 5,
  },
  {
    title: 'Smart Fitness Tracker',
    price: 79.99,
    description: 'Health and activity tracker band with continuous heart rate monitor, sleep analysis, and swim-proof water resistance.',
    image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=500',
    category: 'Electronics',
    rating: 4.2,
    reviewCount: 310,
    stock: 25,
  },
  {
    title: 'Canvas Utility Backpack',
    price: 49.99,
    description: 'Durable vintage canvas rucksack for travel, hiking, or daily school commute, featuring padded laptop sleeve and multiple utility pockets.',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500',
    category: 'Fashion',
    rating: 4.4,
    reviewCount: 74,
    stock: 12,
  },
  {
    title: 'Ceramic Pour-Over Coffee Set',
    price: 35.00,
    description: 'Premium ceramic pour-over coffee brewer with double-wall heat-resistant glass carafe and bamboo matching stand.',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500',
    category: 'Home & Office',
    rating: 4.7,
    reviewCount: 43,
    stock: 20,
  },
  {
    title: 'Wireless Fast Charging Stand',
    price: 29.99,
    description: '15W fast charging stand compatible with iOS and Android devices, featuring a sleek vertical orientation and dual coils for landscape charging.',
    image: 'https://images.unsplash.com/photo-1622445262465-2481c4574875?w=500',
    category: 'Electronics',
    rating: 4.3,
    reviewCount: 195,
    stock: 30,
  },
  {
    title: 'Classic Running Sneakers',
    price: 89.99,
    description: 'Lightweight, breathable mesh athletic shoes designed for road running, gym training, and casual daily walks. Features responsive rubber sole.',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
    category: 'Fashion',
    rating: 4.5,
    reviewCount: 112,
    stock: 14,
  },
];

const seedDB = async () => {
  try {
    const dbUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ecommerce';
    console.log('Connecting to database:', dbUri);
    await mongoose.connect(dbUri);
    console.log('Connected to DB for seeding...');

    // Clear old data
    await User.deleteMany({});
    await Product.deleteMany({});
    await Cart.deleteMany({});
    await Order.deleteMany({});
    console.log('Cleared existing database entries.');

    // Seed products
    const seededProducts = await Product.insertMany(productsData);
    console.log(`Successfully seeded ${seededProducts.length} products!`);

    // Create default Admin
    const adminUser = await User.create({
      name: 'E-commerce Admin',
      email: 'admin@example.com',
      password: 'admin123456',
      role: 'admin',
    });
    console.log(`Admin user created: ${adminUser.email}`);

    // Create default User
    const standardUser = await User.create({
      name: 'John Doe',
      email: 'user@example.com',
      password: 'user123456',
      role: 'user',
    });
    console.log(`Standard user created: ${standardUser.email}`);

    // Create initial empty carts
    await Cart.create({ user: adminUser._id, items: [] });
    await Cart.create({ user: standardUser._id, items: [] });
    console.log('Initialized empty carts for users.');

    console.log('Database Seeding Completed Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();
