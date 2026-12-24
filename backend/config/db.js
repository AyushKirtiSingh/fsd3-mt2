const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI;

  if (!mongoURI) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  const conn = await mongoose.connect(mongoURI, {
    dbName: 'CampusEventDB',
  });

  console.log(`MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
};

module.exports = connectDB;

