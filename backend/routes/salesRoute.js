
import express from "express";

import {
  getSalesDashboard,
  getSalesReport,
} from "../controllers/adminSalesController.js";

import isAuthenticated from "../middlewares/isAuthenticated.js";
import isAdmin from "../middlewares/isAdmin.js";

const router = express.Router();

router.use(isAuthenticated, isAdmin);

// Sales dashboard
router.get("/sales/dashboard", getSalesDashboard);

// Date-wise sales report
router.get("/sales/report", getSalesReport);

export default router;
