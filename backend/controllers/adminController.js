import { User } from "../models/userModel.js";
import Product from "../models/productModel.js";
import Order from "../models/orderModel.js";

// ======================================
// 1. MANAGE PRODUCTS
// ======================================

// GET ALL PRODUCTS
export const getAdminProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("userId", "firstName lastName email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE PRODUCT
export const updateAdminProduct = async (req, res) => {
  try {
    const { productName, productDesc, productPrice, category, brand } =
      req.body;

    const updates = {};

    if (productName !== undefined) updates.productName = productName;
    if (productDesc !== undefined) updates.productDesc = productDesc;
    if (productPrice !== undefined) updates.productPrice = Number(productPrice);
    if (category !== undefined) updates.category = category;
    if (brand !== undefined) updates.brand = brand;

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true },
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE PRODUCT
export const deleteAdminProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================
// 2. MANAGE USERS
// ======================================

// GET ALL USERS
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password -token -otp")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE USER ROLE
export const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
      });
    }

    if (String(req.id) === req.params.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own role",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true },
    ).select("-password -token -otp");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User role updated successfully",
      user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE USER
export const deleteUser = async (req, res) => {
  try {
    if (String(req.id) === req.params.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account",
      });
    }

    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================
// 3. MANAGE ORDERS
// ======================================

// GET ALL ORDERS
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("userId", "firstName lastName email phoneNo")
      .populate("items.product", "productName productPrice productImg")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Orders fetched successfully",
      orders,
    });
  } catch (error) {
    console.error("GET ALL ORDERS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE ORDER
export const getSingleOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("userId", "firstName lastName email phoneNo")
      .populate("items.product", "productName productPrice productImg");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE ORDER STATUS
export const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;

    const allowedStatuses = ["Processing", "Shipped", "Delivered", "Cancelled"];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { new: true, runValidators: true },
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================
// 4. MANAGE SALES
// ======================================

export const getSalesStats = async (req, res) => {
  try {
    const [
      totalProducts,
      totalUsers,
      totalOrders,
      deliveredOrders,
      paidOrders,
      revenueResult,
      monthlySales,
    ] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: "Delivered" }),
      Order.countDocuments({ paymentStatus: "Paid" }),

      Order.aggregate([
        { $match: { paymentStatus: "Paid" } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$totalAmount" },
          },
        },
      ]),

      Order.aggregate([
        { $match: { paymentStatus: "Paid" } },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            revenue: { $sum: "$totalAmount" },
            orders: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      sales: {
        totalProducts,
        totalUsers,
        totalOrders,
        deliveredOrders,
        paidOrders,
        totalRevenue: revenueResult[0]?.totalRevenue || 0,
        monthlySales,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//sales dashboard

export const getSalesDashboard = async (req, res) => {
  try {
    const orders = await Order.find();

    const totalOrders = orders.length;

    const totalSales = orders
      .filter(
        (order) =>
          order.paymentStatus === "Paid" && order.orderStatus !== "Cancelled",
      )
      .reduce((total, order) => total + Number(order.totalAmount || 0), 0);

    const pendingOrders = orders.filter(
      (order) => order.orderStatus === "Processing",
    ).length;

    const deliveredOrders = orders.filter(
      (order) => order.orderStatus === "Delivered",
    ).length;

    return res.status(200).json({
      success: true,
      dashboard: {
        totalOrders,
        totalSales,
        pendingOrders,
        deliveredOrders,
      },
    });
  } catch (error) {
    console.error("SALES DASHBOARD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================
// 5. ADMIN MAIN DASHBOARD
// ======================================

export const getAdminDashboard = async (req, res) => {
  try {
    const currentYear = new Date().getFullYear();

    const paidMatch = {
      paymentStatus: "Paid",
      orderStatus: { $ne: "Cancelled" },
    };

    const [
      totalProducts,
      totalUsers,
      totalOrders,
      pendingOrders,
      revenueResult,
      monthlySales,
      recentOrders,
    ] = await Promise.all([
      // Total Products
      Product.countDocuments(),

      // Total Users
      User.countDocuments(),

      // Total Orders (excluding cancelled)
      Order.countDocuments({
        orderStatus: { $ne: "Cancelled" },
      }),

      // Pending Orders
      Order.countDocuments({
        orderStatus: "Processing",
      }),

      // Total Revenue and Paid Orders
      Order.aggregate([
        {
          $match: {
            paymentStatus: "Paid",
            orderStatus: { $ne: "Cancelled" },
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: {
              $sum: "$totalAmount",
            },
            totalOrders: {
              $sum: 1,
            },
          },
        },
      ]),

      // Monthly Sales for current year
      Order.aggregate([
        {
          $match: {
            ...paidMatch,
            createdAt: {
              $gte: new Date(currentYear, 0, 1),
              $lt: new Date(currentYear + 1, 0, 1),
            },
          },
        },
        {
          $group: {
            _id: { $month: "$createdAt" },
            revenue: { $sum: "$totalAmount" },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // Latest 10 Orders
      Order.find()
        .populate("userId", "firstName lastName email phoneNo")
        .populate("items.product", "productName productPrice productImg")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
    ]);

    // Revenue
    const totalRevenue = revenueResult[0]?.totalRevenue || 0;

    const paidOrders = revenueResult[0]?.totalOrders || 0;

    // Monthly chart with all 12 months
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    const monthlyReport = monthNames.map((month, index) => {
      const data = monthlySales.find((item) => item._id === index + 1);

      return {
        month,
        revenue: data?.revenue || 0,
        orders: data?.orders || 0,
      };
    });

    return res.status(200).json({
      success: true,
      message: "Admin dashboard fetched successfully",

      dashboard: {
        summary: {
          totalProducts,
          totalUsers,
          totalOrders,
          totalRevenue,
          paidOrders,
          pendingOrders,
        },

        monthlySales: monthlyReport,

        recentOrders,
      },
    });
  } catch (error) {
    console.error("ADMIN DASHBOARD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch admin dashboard",
      error: error.message,
    });
  }
};
