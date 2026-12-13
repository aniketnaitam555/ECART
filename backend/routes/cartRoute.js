import express from "express";

import {
  addToCart,
  getCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
} from "../controllers/cartController.js";

import  isAuthenticated  from "../middlewares/isAuthenticated.js";

const router = express.Router();

router.use(isAuthenticated);

// Add product to cart
router.post("/add", addToCart);

// Get cart
router.get("/", getCart);

// Update product quantity
router.put("/update", updateCartQuantity);

// Remove product from cart
router.delete("/remove/:productId",  removeFromCart);

// Clear cart
router.delete("/clear",  clearCart);

export default router;