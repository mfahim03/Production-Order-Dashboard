import mongoose from "mongoose";

const DEFAULT_URI = "mongodb://127.0.0.1:27017/production-orders";

let connectionPromise: Promise<typeof mongoose> | null = null;

export async function connectDb(uri: string = process.env.MONGODB_URI ?? DEFAULT_URI) {
  if (mongoose.connection.readyState === 1) return mongoose;

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(uri).catch((error: unknown) => {
      connectionPromise = null;
      throw error;
    });
  }

  return connectionPromise;
}

export async function disconnectDb() {
  connectionPromise = null;
  return mongoose.disconnect();
}
