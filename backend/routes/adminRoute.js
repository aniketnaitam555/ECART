import express from "express";
import {
  getAdminProducts,
  updateAdminProduct,
  deleteAdminProduct,
  getAllOrders,
  getSalesStats,
  getAdminDashboard,
} from "../controllers/adminController.js";

import {
  getAllUsers,
  getSingleUser,
  updateUserRole,
  toggleUserBlock,
  deleteUser,
} from "../controllers/adminUserController.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import isAdmin from "../middlewares/isAdmin.js";
import {
  getSingleOrder,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { getSalesDashboard } from "../controllers/adminSalesController.js";

const router = express.Router();

// Protect every admin API
router.use(isAuthenticated);
router.use(isAdmin);

// Manage Products
router.get("/products", isAuthenticated, isAdmin, getAdminProducts);
router.delete("/products/:id", isAuthenticated, isAdmin, deleteAdminProduct);
router.put("/products/:id", isAuthenticated, isAdmin, updateAdminProduct);

// Manage Users

router.get("/users", getAllUsers);
router.get("/users/:id", getSingleUser);
router.put("/users/:id/role", updateUserRole);
router.put("/users/:id/block", toggleUserBlock);
router.delete("/users/:id", deleteUser);

// Manage Orders
router.get("/orders", isAuthenticated, isAdmin, getAllOrders);
router.get("/orders/:id", getSingleOrder);
router.put("/orders/:id/status", updateOrderStatus);

// Manage Sales
router.get("/sales/dashboard", isAuthenticated, isAdmin, getSalesDashboard);

// Admin Dashboard
router.get("/dashboard", getAdminDashboard);

export default router;
