import mongoose from "mongoose";

const DEFAULT_URI = "mongodb://127.0.0.1:27017/production-orders";

export async function connectDb(uri: string = process.env.MONGODB_URI ?? DEFAULT_URI) {
  await mongoose.connect(uri);
}

export const disconnectDb = () => mongoose.disconnect();
