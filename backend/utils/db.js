// backend/db.js
import mongoose from "mongoose";

let isConnected = false;

/**
 * Connect to MongoDB (lazy – only once per cold-start)
 * @returns {Promise<void>}
 */
export const connectDB = async () => {
  if (isConnected) return;

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    isConnected = true;
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    throw err;               // let the caller handle the error
  }
};

/**
 * Optional: expose connection state for health checks
 */
export const getDBStatus = () => ({
  connected: isConnected,
});