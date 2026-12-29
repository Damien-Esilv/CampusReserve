import express from "express";
import {
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
} from "../controllers/user.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

const router = express.Router();

// US-01 (SCRUM-54): View all users (admin & manager)
router.get("/", requireAuth, requireRole("admin", "manager"), listUsers);

// US-02 (SCRUM-55): View single user details (admin & manager)
router.get("/:id", requireAuth, requireRole("admin", "manager"), getUserById);

// US-03 (SCRUM-56): Create a new user (admin only)
router.post("/", requireAuth, requireRole("admin"), createUser);

// US-04 (SCRUM-57): Update a user (admin only)
router.put("/:id", requireAuth, requireRole("admin"), updateUser);

// US-05 (SCRUM-58): Delete a user (admin only)
router.delete("/:id", requireAuth, requireRole("admin"), deleteUser);

export default router;
