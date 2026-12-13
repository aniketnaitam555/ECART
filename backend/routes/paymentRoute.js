
import express from "express";

import {
  createRazorpayOrder,
  verifyRazorpayPayment,
  placeCODOrder,
} from "../controllers/paymentController.js";

import isAuthenticated from "../middlewares/isAuthenticated.js";

const router = express.Router();

router.use(isAuthenticated);

router.post(
  "/create-razorpay-order",
  createRazorpayOrder
);

router.post(
  "/verify-razorpay-payment",
  verifyRazorpayPayment
);

router.post(
  "/cod",
  placeCODOrder
);

export default router;
