import express from "express";
import {
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
} from "../controllers/user.controller.js";

const router = express.Router();

// US-01 (SCRUM-54): View all users
router.get("/", listUsers);

// US-02 (SCRUM-55): View single user details
router.get("/:id", getUserById);

// US-03 (SCRUM-56): Create a new user
router.post("/", createUser);

// US-04 (SCRUM-57): Update a user
router.put("/:id", updateUser);

// US-05 (SCRUM-58): Delete a user
router.delete("/:id", deleteUser);

export default router;
