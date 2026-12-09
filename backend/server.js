
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";

import connectDB from "./database/db.js";

import userRoute from "./routes/userRoute.js";
import productRoute from "./routes/productRoute.js";
import cartRoute from "./routes/cartRoute.js";
import adminRoute from "./routes/adminRoute.js";
import adminOrderRoute from "./routes/orderRoute.js";
import adminSalesRoute from "./routes/salesRoute.js";
import orderRoute from "./routes/orderRoute.js";
import newsletterRoute from "./routes/newsletterRoute.js";
import paymentRoute from "./routes/paymentRoute.js";

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  "http://localhost:5173",
  "https://loquacious-naiad-0db894.netlify.app",
  process.env.FRONTEND_URL,
]


app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS: " + origin));
      }
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
    credentials: true,
  })
);


app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ECART Backend is running!",
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ECART Backend is healthy",
  });
});

// API routes
app.use("/api/v1/user", userRoute);
app.use("/api/v1/product", productRoute);
app.use("/api/v1/cart", cartRoute);

app.use("/api/v1/admin", adminRoute);
app.use("/api/v1/admin", adminOrderRoute);
app.use("/api/v1/admin", adminSalesRoute);

app.use("/api/v1/order", orderRoute);
app.use("/api/v1/newsletter", newsletterRoute);
app.use("/api/v1/payment", paymentRoute);

// Error handler
app.use((err, req, res, next) => {
  console.error("Backend Error:", err);

  res.status(500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log(`ECART Server running on port ${PORT}`);
    });

    server.keepAliveTimeout = 120000;
    server.headersTimeout = 125000;

  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
};

startServer();
