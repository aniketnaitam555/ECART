//import "dotenv/config"
import dotenv from "dotenv";
import express from "express"
import connectDB from "./database/db.js"
import userRoute from "./routes/userRoute.js"
import productRoute from "./routes/productRoute.js"
import cors from "cors"
import cartRoute from "./routes/cartRoute.js";
import adminRoute from "./routes/adminRoute.js";
import adminOrderRoute from "./routes/orderRoute.js";
import adminSalesRoute from "./routes/salesRoute.js";
import adminUserRoute from "./routes/adminRoute.js";
import orderRoute from "./routes/orderRoute.js";
import newsletterRoute from "./routes/newsletterRoute.js";
import paymentRoute from "./routes/paymentRoute.js";

const app = express()
const PORT = process.env.PORT || 5000

//middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors({
    origin:"http://localhost:5173",
    credentials:true
}))

dotenv.config({ path: "./.env" });
app.use("/api/v1/user",userRoute) //routes started 
app.use("/api/v1/product",productRoute) 
app.use("/api/v1/cart", cartRoute);
app.use("/api/v1/admin", adminRoute);
app.use("/api/v1/admin", adminOrderRoute);
app.use("/api/v1/admin", adminSalesRoute);
app.use("/api/v1/admin", adminUserRoute);
app.use("/api/v1/order", orderRoute);
app.use("/api/v1/newsletter", newsletterRoute);
app.use("/api/v1/payment", paymentRoute);
//http://localhost:3000/api/v1/product/getAllProduct


app.listen (PORT,()=>{
    connectDB()
    console.log(`Server is listening at port:${PORT}`)
})