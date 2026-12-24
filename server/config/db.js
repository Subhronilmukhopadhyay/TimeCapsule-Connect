import mongoose from 'mongoose';
import 'dotenv/config';
import pkg from 'pg';

const { Pool } = pkg;

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected...');
  } catch (error) {
    console.error('Database Connection Error:', error);
    process.exit(1);
  }
};

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// A connection that drops while idle is replaced by the pool. Without this
// handler, Node treats it as a crash and stops the whole server.
pool.on('error', (error) => console.error('PostgreSQL connection lost:', error.message));

pool.connect()
  .then(client => {
    console.log('✅ Connected to PostgreSQL successfully!');
    client.release(); // Release client back to the pool
  })
  .catch(err => {
    console.error('❌ PostgreSQL connection error:', err.message);
    process.exit(1); // Exit the app if DB connection fails
  });

export {connectDB, pool};
