require('dotenv').config();
const connectDB = require('../config/db');

const runSeed = async () => {
  await connectDB();
  console.log('Seed script ready.');
  process.exit(0);
};

if (require.main === module) {
  runSeed();
}
