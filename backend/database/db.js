import mongoose from "mongoose"
import "dotenv/config"
const connectDB = async () => {
  try {
      await mongoose.connect(`${process.env.MONGO_URI}ECART-YT`)
      console.log("MONGODB Connected Successfully !!")
  } catch (error) {
    console.log("MongoDB connection Failed:",error);
  } 
}

export default connectDB