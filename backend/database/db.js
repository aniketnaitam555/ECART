
import mongoose from "mongoose";
import "dotenv/config";

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error(
        "MONGO_URI is missing in environment variables"
      );
    }

    const conn = await mongoose.connect(
      process.env.MONGO_URI,
      {
        dbName: "ECART-YT",
        serverSelectionTimeoutMS: 10000,
      }
    );

    console.log("MongoDB Connected Successfully!");
    console.log("Database:", conn.connection.name);
    console.log("Host:", conn.connection.host);

    return conn;

  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    throw error;
  }
};

export default connectDB;
