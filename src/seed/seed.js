require('dotenv').config();
const connectDB = require('../config/db');
const Admin = require('../models/admin.model');

const seedAdmin = async () => {
  await connectDB();

  const email = process.env.ADMIN_EMAIL || 'admin@sunwaysolution.com';
  const password = process.env.ADMIN_PASSWORD || 'Admin@123';

  const existingAdmin = await Admin.findOne({ email });
  if (existingAdmin) {
    console.log(`Admin already exists: ${email}`);
    process.exit(0);
  }

  await Admin.create({
    name: 'Admin',
    email,
    password,
  });

  console.log(`Admin created: ${email}`);
  process.exit(0);
};

seedAdmin().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
