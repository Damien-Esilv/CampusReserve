import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/user.model.js";
import { isValidPassword } from "../utils/authValidation.js";
import {
  isNonEmptyString,
  isValidEmail,
  isValidRole,
  isValidStatus,
  isValidUser
} from "../utils/userValidation.js";

function handleUserError(err, res, next) {
  if (err.code === 11000) {
    return res.status(409).json({ error: "Email already used" });
  }
  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({ error: err.message });
  }
  next(err);
}

// US-01 (SCRUM-54): View all users (optionally filtered by role and/or status)
export async function listUsers(req, res, next) {
  try {
    const { role, status } = req.query ?? {};

    if (role !== undefined && !isValidRole(role)) {
      return res.status(400).json({ error: "Invalid role filter" });
    }
    if (status !== undefined && !isValidStatus(status)) {
      return res.status(400).json({ error: "Invalid status filter" });
    }

    let query = User.find();
    if (role !== undefined) {
      query = query.byRole(role.trim());
    }
    if (status !== undefined) {
      query = query.byStatus(status.trim());
    }

    const users = await query.sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (err) {
    next(err);
  }
}

// US-02 (SCRUM-55): View single user details
export async function getUserById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json(user);
  } catch (err) {
    next(err);
  }
}

// US-03 (SCRUM-56): Create a new user
export async function createUser(req, res, next) {
  try {
    const body = req.body ?? {};
    const { name, email, role, status, password } = body;

    if (!isNonEmptyString(name) || !isNonEmptyString(email)) {
      return res.status(400).json({
        error: "Missing required fields: name and email are required"
      });
    }

    if (!isValidUser(body)) {
      return res.status(400).json({ error: "Invalid user payload" });
    }

    if (password !== undefined && !isValidPassword(password)) {
      return res.status(400).json({
        error: "Password must be at least 6 characters long"
      });
    }

    const userData = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: role !== undefined ? role.trim() : "student",
      status: status !== undefined ? status.trim() : "active"
    };

    if (password !== undefined) {
      userData.passwordHash = await bcrypt.hash(password, 10);
    }

    const newUser = await User.create(userData);

    res.status(201).json(newUser);
  } catch (err) {
    handleUserError(err, res, next);
  }
}

// US-04 (SCRUM-57): Update a user
export async function updateUser(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }

    const { name, email, role, status, password } = req.body ?? {};

    if (name !== undefined && !isNonEmptyString(name)) {
      return res.status(400).json({ error: "Invalid name" });
    }
    if (email !== undefined && !isValidEmail(email)) {
      return res.status(400).json({ error: "Invalid email" });
    }
    if (role !== undefined && !isValidRole(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }
    if (status !== undefined && !isValidStatus(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }
    if (password !== undefined && password !== "" && !isValidPassword(password)) {
      return res.status(400).json({
        error: "Password must be at least 6 characters long"
      });
    }

    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (email !== undefined) updates.email = email.trim().toLowerCase();
    if (role !== undefined) updates.role = role.trim();
    if (status !== undefined) updates.status = status.trim();
    if (password !== undefined && password !== "") {
      updates.passwordHash = await bcrypt.hash(password, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(id, updates, {
      returnDocument: "after",
      runValidators: true
    });

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json(updatedUser);
  } catch (err) {
    handleUserError(err, res, next);
  }
}

// US-05 (SCRUM-58): Delete a user
export async function deleteUser(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }

    const deletedUser = await User.findByIdAndDelete(id);
    if (!deletedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
