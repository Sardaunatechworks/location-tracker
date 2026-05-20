const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/live-tracker', {
      serverSelectionTimeoutMS: 2000 // Timeout quickly if not running
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`⚠️ Local MongoDB Connection Failed: ${error.message}`);
    console.log('🔄 Spinning up in-memory MongoDB server as fallback...');
    
    try {
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      
      const memConn = await mongoose.connect(mongoUri);
      console.log(`✅ In-Memory MongoDB Connected: ${memConn.connection.host}`);
    } catch (memError) {
      console.error(`❌ Failed to start In-Memory MongoDB: ${memError.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
