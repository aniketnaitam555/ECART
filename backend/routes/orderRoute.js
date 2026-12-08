
import express from "express";

import {
  getAllOrders,
  getSingleOrder,
  updateOrderStatus,
  placeOrder,
  getMyOrders,
} from "../controllers/orderController.js";

import isAuthenticated from "../middlewares/isAuthenticated.js";
import isAdmin from "../middlewares/isAdmin.js";

const router = express.Router();

// CUSTOMER ROUTES

// Place order
router.post("/place", isAuthenticated, placeOrder);

// Get logged-in customer's orders
router.get("/my-orders", isAuthenticated, getMyOrders);

// Get single customer's order
router.get("/my-orders/:id", isAuthenticated, getSingleOrder);


// ADMIN ROUTES

// Get all orders
router.get("/orders", isAuthenticated, isAdmin, getAllOrders);

// Get single order
router.get("/orders/:id", isAuthenticated, isAdmin, getSingleOrder);

// Update order status
router.put("/orders/:id/status", isAuthenticated, isAdmin, updateOrderStatus);

export default router;
