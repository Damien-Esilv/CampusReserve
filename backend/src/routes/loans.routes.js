import express from "express";
import {
  listLoans,
  getLoanById,
  createLoan,
  updateLoan,
  deleteLoan
} from "../controllers/loan.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", requireAuth, listLoans);
router.get("/:id", requireAuth, getLoanById);
router.post("/", requireAuth, requireRole("admin", "manager"), createLoan);
router.put("/:id", requireAuth, requireRole("admin", "manager"), updateLoan);
router.delete("/:id", requireAuth, requireRole("admin", "manager"), deleteLoan);

export default router;
