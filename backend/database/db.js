
import mongoose from "mongoose";
import "dotenv/config";

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in environment variables");
    }

    const conn = await mongoose.connect(process.env.MONGO_URI, {
      dbName: "ECART-YT",
    });

    console.log("MONGODB Connected Successfully!");
    console.log("Connected Database:", conn.connection.name);

  } catch (error) {
    console.error("MongoDB connection Failed:", error.message);
    throw error;
  }
};

export default connectDB;
