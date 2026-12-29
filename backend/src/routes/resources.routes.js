import express from "express";
import {
  listResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource
} from "../controllers/resource.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", requireAuth, listResources);
router.get("/:id", requireAuth, getResourceById);
router.post("/", requireAuth, requireRole("admin", "manager"), createResource);
router.put("/:id", requireAuth, requireRole("admin", "manager"), updateResource);
router.delete("/:id", requireAuth, requireRole("admin", "manager"), deleteResource);

export default router;
