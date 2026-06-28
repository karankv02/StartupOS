const mongoose = require('mongoose');

let isMockDB = false;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/startupos', {
      serverSelectionTimeoutMS: 3000 // Timeout quickly if not running
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    global.isMockDB = false;
    return conn;
  } catch (error) {
    console.warn('\n================================================================');
    console.warn('⚠️  WARNING: Could not connect to MongoDB.');
    console.warn(`Error: ${error.message}`);
    console.warn('StartupOS AI will run in DEMO MODE with in-memory mock storage.');
    console.warn('No external database setup required for review!');
    console.warn('================================================================\n');
    global.isMockDB = true;
    return null;
  }
};

module.exports = { connectDB };
