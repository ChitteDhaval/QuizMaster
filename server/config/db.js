const mongoose = require('mongoose');

/**
 * Connect to MongoDB Atlas database
 */
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri || mongoUri.trim() === '') {
      console.warn('⚠️  WARNING: MONGODB_URI is not set in server/.env file.');
      console.warn('👉 Please configure your MongoDB Atlas connection string to save data.');
      return;
    }

    const conn = await mongoose.connect(mongoUri);
    console.log(`✅ MongoDB Atlas Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
  }
};

module.exports = connectDB;
