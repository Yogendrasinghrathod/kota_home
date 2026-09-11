import express from "express";
import { authenticateUser } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/adminMiddleware.js";
import { createAdminListing } from "../controllers/adminController.js";

const router = express.Router();

router.post(
  "/listings",
  authenticateUser,
  requireAdmin,
  createAdminListing
);

export default router;
