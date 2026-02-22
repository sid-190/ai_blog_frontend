require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('../models/Category');

const categories = [
  { name: 'Technology', description: 'Tech news, tutorials and innovations' },
  { name: 'Travel', description: 'Travel guides and experiences' },
  { name: 'Health', description: 'Health, fitness and wellness' },
  { name: 'Food', description: 'Recipes, restaurants and food culture' },
  { name: 'Business', description: 'Business, startups and finance' },
  { name: 'Lifestyle', description: 'Lifestyle, fashion and culture' },
  { name: 'Education', description: 'Learning, tutorials and how-tos' },
  { name: 'Entertainment', description: 'Movies, music and pop culture' },
];

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  await Category.deleteMany({});
  await Category.insertMany(categories);

  console.log(`Seeded ${categories.length} categories successfully`);
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
