import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("MongoDB connection URL is missing.");
}

let cached = globalThis.mongoose;
console.log("CONNECTED DATABASE:", {
  host: mongoose.connection.host,
  database: mongoose.connection.name,
});
if (!cached) {
  cached = globalThis.mongoose = {
    conn: null,
    promise: null,
  };
}

const connectDB = async () => {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI);
  }

  try {
    cached.conn = await cached.promise;
    await mongoose.connection.asPromise();

console.log("CONNECTED DATABASE:", {
  host: mongoose.connection.host,
  database: mongoose.connection.name,
  readyState: mongoose.connection.readyState,
});
    console.log("MongoDB connected successfully.");
    return cached.conn;
  } catch (error) {
    cached.promise = null;
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
};

export default connectDB;