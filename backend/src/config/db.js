const mongoose = require('mongoose');

let connecting = null;

// Safe to call more than once: it reuses the open connection, or the attempt
// already in progress.
async function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose;
  if (connecting) return connecting;

  // MONGODB_URI is the name used by the MongoDB Atlas integration on Vercel.
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGO_URI is not set. Copy .env.example to .env and fill it in.');
  }

  // Ignore query filters that reference fields absent from the schema.
  mongoose.set('strictQuery', true);

  const options = { serverSelectionTimeoutMS: 5000 };
  // Only needed when the connection string does not name a database.
  if (process.env.DB_NAME) options.dbName = process.env.DB_NAME;

  connecting = mongoose.connect(uri, options).finally(() => {
    connecting = null;
  });

  return connecting;
}

async function disconnectDB() {
  await mongoose.connection.close();
}

module.exports = { connectDB, disconnectDB };
