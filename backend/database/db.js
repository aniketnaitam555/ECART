
import mongoose from "mongoose";
import "dotenv/config";

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in environment variables");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MONGODB Connected Successfully!");
  } catch (error) {
    console.error("MongoDB connection Failed:", error.message);
    throw error;
  }
};

export default connectDB;
