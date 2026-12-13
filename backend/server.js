
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import connectDB from "./database/db.js";

// Import routes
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

// ------------------------------------
// 1. CORS CONFIGURATION
// ------------------------------------

const allowedOrigins = [
  "http://localhost:5173",
  "https://thriving-scone-a5fb25.netlify.app",
  "https://ecart-ecommerce-clone.netlify.app",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (e.g. server-to-server)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.log("Blocked CORS Origin:", origin);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Handle preflight requests
app.options(/.*/, cors());

// ------------------------------------
// 2. BODY PARSING
// ------------------------------------

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ------------------------------------
// 3. ROOT ROUTE
// ------------------------------------

app.get("/", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "ECART Backend API is running successfully",
    version: "2.0.0",
    deployment: "ECART-NEW",
  });
});

// ------------------------------------
// 4. HEALTH CHECK ROUTE
// ------------------------------------

app.get("/health", (req, res) => {
  return res.status(200).json({
    success: true,
    service: "ECART Backend",
    server: "running",
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// ------------------------------------
// 5. DATABASE READINESS ROUTE
// ------------------------------------

app.get("/ready", (req, res) => {
  const dbState = mongoose.connection.readyState;

  const dbStatus = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };

  if (dbState !== 1) {
    return res.status(503).json({
      success: false,
      server: "running",
      database: dbStatus[dbState] || "unknown",
      message: "MongoDB is not ready",
    });
  }

  return res.status(200).json({
    success: true,
    server: "running",
    database: "connected",
    timestamp: new Date().toISOString(),
  });
});

// ------------------------------------
// 6. ECART API ROUTES
// ------------------------------------

app.use("/api/v1/user", userRoute);
app.use("/api/v1/product", productRoute);
app.use("/api/v1/cart", cartRoute);

app.use("/api/v1/admin", adminRoute);
app.use("/api/v1/admin", adminOrderRoute);
app.use("/api/v1/admin", adminSalesRoute);

app.use("/api/v1/order", orderRoute);
app.use("/api/v1/newsletter", newsletterRoute);
app.use("/api/v1/payment", paymentRoute);

// ------------------------------------
// 7. 404 ROUTE
// Keep this after all API routes
// ------------------------------------

app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ------------------------------------
// 8. GLOBAL ERROR HANDLER
// ------------------------------------

app.use((err, req, res, next) => {
  console.error("Backend Error:", err);

  if (res.headersSent) {
    return next(err);
  }

  return res.status(500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// ------------------------------------
// 9. START EXPRESS SERVER
// ------------------------------------

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log("--------------------------------");
  console.log("ECART BACKEND STARTED");
  console.log(`PORT: ${PORT}`);
  console.log("ROOT: /");
  console.log("HEALTH: /health");
  console.log("DATABASE: /ready");
  console.log("--------------------------------");
});

// ------------------------------------
// 10. CONNECT MONGODB
// ------------------------------------

const connectDatabase = async () => {
  while (true) {
    try {
      await connectDB();

      console.log("MongoDB connected successfully");
      break;
    } catch (error) {
      console.error("MongoDB connection failed:", error.message);
      console.log("Retrying MongoDB connection in 5 seconds...");

      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }
};

connectDatabase();

// ------------------------------------
// 11. GRACEFUL SHUTDOWN
// ------------------------------------

const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down...`);

  server.close(async () => {
    try {
      await mongoose.disconnect();

      console.log("MongoDB disconnected");
      process.exit(0);
    } catch (error) {
      console.error("Shutdown error:", error);
      process.exit(1);
    }
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
