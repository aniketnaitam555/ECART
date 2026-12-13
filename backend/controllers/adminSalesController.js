
import Order from "../models/orderModel.js";

// GET SALES DASHBOARD
export const getSalesDashboard = async (req, res) => {
  try {
    // Paid, non-cancelled orders count as realized sales
    const paidMatch = {
      paymentStatus: "Paid",
      orderStatus: { $ne: "Cancelled" },
    };

    const [
      totalOrders,
      paidStats,
      pendingPayments,
      failedPayments,
      monthlySales,
      recentSales,
    ] = await Promise.all([

      // All orders excluding cancelled orders
      Order.countDocuments({
        orderStatus: { $ne: "Cancelled" },
      }),

      // Total realized revenue
      Order.aggregate([
        { $match: paidMatch },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$totalAmount" },
            paidOrders: { $sum: 1 },
          },
        },
      ]),

      // Pending payments
      Order.countDocuments({
        paymentStatus: "Pending",
        orderStatus: { $ne: "Cancelled" },
      }),

      // Failed payments
      Order.countDocuments({
        paymentStatus: "Failed",
        orderStatus: { $ne: "Cancelled" },
      }),

      // Monthly revenue for current year
      Order.aggregate([
        {
          $match: {
            ...paidMatch,
            createdAt: {
              $gte: new Date(new Date().getFullYear(), 0, 1),
              $lt: new Date(new Date().getFullYear() + 1, 0, 1),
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

      // Latest 10 orders
      Order.find({
        orderStatus: { $ne: "Cancelled" },
      })
        .populate("userId", "firstName lastName email")
        .populate("items.product", "productName productPrice productImg")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
    ]);

    const stats = paidStats[0] || {
      totalRevenue: 0,
      paidOrders: 0,
    };

    const monthNames = [
      "January", "February", "March",
      "April", "May", "June",
      "July", "August", "September",
      "October", "November", "December",
    ];

    // Include months with zero sales
    const monthlyReport = monthNames.map((month, index) => {
      const data = monthlySales.find(
        (item) => item._id === index + 1
      );

      return {
        month,
        revenue: data?.revenue || 0,
        orders: data?.orders || 0,
      };
    });

    return res.status(200).json({
  success: true,
  message: "Sales dashboard fetched successfully",

  dashboard: {
    summary: {
      totalOrders,
      paidOrders: stats.paidOrders,
      totalRevenue: stats.totalRevenue,
      pendingPayments,
      failedPayments,
      averageOrderValue:
        stats.paidOrders > 0
          ? stats.totalRevenue / stats.paidOrders
          : 0,
    },

    monthlySales: monthlyReport,
    recentSales,
  },
});

  } catch (error) {
    console.error("Sales Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch sales dashboard",
      error: error.message,
    });
  }
};


// GET CUSTOM DATE RANGE SALES REPORT
export const getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const match = {
      paymentStatus: "Paid",
      orderStatus: { $ne: "Cancelled" },
    };

    if (startDate || endDate) {
      match.createdAt = {};

      if (startDate) {
        const start = new Date(startDate);

        if (Number.isNaN(start.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid start date",
          });
        }

        start.setHours(0, 0, 0, 0);
        match.createdAt.$gte = start;
      }

      if (endDate) {
        const end = new Date(endDate);

        if (Number.isNaN(end.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid end date",
          });
        }

        end.setHours(23, 59, 59, 999);
        match.createdAt.$lte = end;
      }

      if (
        match.createdAt.$gte &&
        match.createdAt.$lte &&
        match.createdAt.$gte > match.createdAt.$lte
      ) {
        return res.status(400).json({
          success: false,
          message: "Start date must be before end date",
        });
      }
    }

    const [report, orders] = await Promise.all([
      Order.aggregate([
        { $match: match },
        {
          $group: {
            _id: null,
            revenue: { $sum: "$totalAmount" },
            totalOrders: { $sum: 1 },
          },
        },
      ]),

      Order.find(match)
        .populate("user", "firstName lastName email")
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      report: report[0] || {
        revenue: 0,
        totalOrders: 0,
      },
      orders,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
