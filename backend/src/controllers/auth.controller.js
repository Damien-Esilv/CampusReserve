import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import { signAuthToken } from "../middleware/auth.middleware.js";
import {
  isValidLoginPayload,
  isValidPassword,
  isValidRegisterPayload,
  isValidSelfRegisterRole
} from "../utils/authValidation.js";
import { isNonEmptyString, isValidEmail } from "../utils/userValidation.js";

function handleAuthError(err, res, next) {
  if (err.code === 11000) {
    return res.status(409).json({ error: "Email already used" });
  }
  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({ error: err.message });
  }
  next(err);
}

// POST /api/auth/register
export async function register(req, res, next) {
  try {
    const body = req.body ?? {};
    const { name, email, password, role } = body;

    if (role !== undefined && !isValidSelfRegisterRole(role)) {
      return res.status(400).json({
        error: "Self-registration is only allowed for student or teacher roles"
      });
    }

    if (!isNonEmptyString(name) || !isValidEmail(email)) {
      return res.status(400).json({
        error: "Valid name and email are required"
      });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({
        error: "Password must be at least 6 characters long"
      });
    }

    if (!isValidRegisterPayload(body)) {
      return res.status(400).json({ error: "Invalid registration payload" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: role !== undefined ? role.trim() : "student",
      status: "active",
      passwordHash
    });

    const token = signAuthToken(user);
    res.status(201).json({ token, user });
  } catch (err) {
    handleAuthError(err, res, next);
  }
}

// POST /api/auth/login
export async function login(req, res, next) {
  try {
    const body = req.body ?? {};
    if (!isValidLoginPayload(body)) {
      return res.status(400).json({ error: "Valid email and password are required" });
    }

    const email = body.email.trim().toLowerCase();
    const user = await User.findOne({ email }).select("+passwordHash");

    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const matches = await bcrypt.compare(body.password, user.passwordHash);
    if (!matches) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    if (user.status !== "active") {
      return res.status(403).json({ error: "Account is inactive" });
    }

    const token = signAuthToken(user);
    res.status(200).json({ token, user });
  } catch (err) {
    next(err);
  }
}

// GET /api/auth/me
export async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    if (user.status !== "active") {
      return res.status(403).json({ error: "Account is inactive" });
    }

    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
}
