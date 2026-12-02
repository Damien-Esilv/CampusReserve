import express from "express";
import {
  listResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource
} from "../controllers/resource.controller.js";

const router = express.Router();

router.get("/", listResources);
router.get("/:id", getResourceById);
router.post("/", createResource);
router.put("/:id", updateResource);
router.delete("/:id", deleteResource);

export default router;
