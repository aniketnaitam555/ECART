
import crypto from "crypto";
import razorpay from "../config/razorpay.js";

import Cart from "../models/cartModel.js";
import Order from "../models/orderModel.js";

// =====================================
// GET CART ITEMS AND CALCULATE TOTAL
// =====================================

const getCartDetails = async (userId) => {
  const cart = await Cart.findOne({ userId })
    .populate("items.productId");

  if (!cart || !cart.items.length) {
    throw new Error("Your cart is empty");
  }

  let totalAmount = 0;

  const orderItems = cart.items.map((item) => {
    const product = item.productId;

    if (!product) {
      throw new Error("Product not found");
    }

    const price = Number(product.productPrice);
    const quantity = Number(item.quantity);

    if (!Number.isFinite(price) || price < 0 ||
        !Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Invalid product price or quantity");
    }

    totalAmount += price * quantity;

    return {
      product: product._id,
      price,
      quantity,
    };
  });

  return { orderItems, totalAmount };
};

// =====================================
// 1. CREATE RAZORPAY ORDER
// =====================================

export const createRazorpayOrder = async (req, res) => {
  try {
    const userId = req.user._id;
    const { shippingAddress } = req.body;

    if (
      !shippingAddress?.fullName ||
      !shippingAddress?.phone ||
      !shippingAddress?.address ||
      !shippingAddress?.city ||
      !shippingAddress?.state ||
      !shippingAddress?.pincode
    ) {
      return res.status(400).json({
        success: false,
        message: "Complete shipping address is required",
      });
    }

    const { orderItems, totalAmount } =
      await getCartDetails(userId);

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: `ecart_${Date.now()}`,
    });

    // Save pending order in MongoDB

    const newOrder = await Order.create({
      userId,
      items: orderItems,
      shippingAddress,
      paymentMethod: "RAZORPAY",
      paymentStatus: "Pending",
      razorpayOrderId: razorpayOrder.id,
      totalAmount,
    });

    return res.status(201).json({
      success: true,
      message: "Razorpay order created",
      orderId: newOrder._id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      key: process.env.RAZORPAY_KEY_ID,
    });

  } catch (error) {
    console.log("Create Razorpay Order Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Payment order creation failed",
    });
  }
};

// =====================================
// 2. VERIFY RAZORPAY PAYMENT
// =====================================

export const verifyRazorpayPayment = async (req, res) => {
  try {
    const userId = req.user._id;

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details are incomplete",
      });
    }

    // Find the order belonging to this user

    const order = await Order.findOne({
      userId,
      razorpayOrderId: razorpay_order_id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Prevent duplicate verification

    if (order.paymentStatus === "Paid") {
      return res.json({
        success: true,
        message: "Payment already verified",
        order,
      });
    }

    // Generate server-side signature

    const generatedSignature = crypto
      .createHmac(
        "sha256",
        process.env.RAZORPAY_KEY_SECRET
      )
      .update(
        `${order.razorpayOrderId}|${razorpay_payment_id}`
      )
      .digest("hex");

    const signatureBuffer = Buffer.from(generatedSignature);
    const receivedBuffer = Buffer.from(razorpay_signature);

    if (
      signatureBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(signatureBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    // Verify payment directly with Razorpay

    const payment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (
      payment.order_id !== order.razorpayOrderId ||
      payment.status !== "captured" ||
      payment.amount !== Math.round(order.totalAmount * 100) ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment is not captured or payment details do not match",
      });
    }

    // Update ECART order

    order.paymentStatus = "Paid";
    order.razorpayPaymentId = razorpay_payment_id;

    await order.save();

    // Clear user's cart only after successful verification

    await Cart.findOneAndUpdate(
      { userId },
      { $set: { items: [] } }
    );

    return res.status(200).json({
      success: true,
      message: "Payment successful and order confirmed",
      order,
    });

  } catch (error) {
    console.log("Verify Payment Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Payment verification failed",
    });
  }
};

// =====================================
// 3. CASH ON DELIVERY
// =====================================

export const placeCODOrder = async (req, res) => {
  try {
    const userId = req.user._id;
    const { shippingAddress } = req.body;

    if (
      !shippingAddress?.fullName ||
      !shippingAddress?.phone ||
      !shippingAddress?.address ||
      !shippingAddress?.city ||
      !shippingAddress?.state ||
      !shippingAddress?.pincode
    ) {
      return res.status(400).json({
        success: false,
        message: "Complete shipping address is required",
      });
    }

    const { orderItems, totalAmount } =
      await getCartDetails(userId);

    const order = await Order.create({
      userId,
      items: orderItems,
      shippingAddress,
      paymentMethod: "COD",
      paymentStatus: "Pending",
      totalAmount,
    });

    await Cart.findOneAndUpdate(
      { userId },
      { $set: { items: [] } }
    );

    return res.status(201).json({
      success: true,
      message: "COD order placed successfully",
      order,
    });

  } catch (error) {
    console.log("COD Order Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to place COD order",
    });
  }
};
