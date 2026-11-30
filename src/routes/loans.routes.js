import express from "express";
import mongoose from "mongoose";
import Loan from "../models/loan.model.js";

const router = express.Router();

// US-01 (SCRUM-37): List all equipment loans
// GET /api/loans
router.get("/", async (req, res, next) => {
  try {
    const loans = await Loan.find().sort({ createdAt: -1 });
    res.status(200).json(loans);
  } catch (err) {
    next(err);
  }
});

// US-02 (SCRUM-39): Retrieve a loan by ID
// GET /api/loans/:id
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid loan ID" });
    }

    const loan = await Loan.findById(id);
    if (!loan) {
      return res.status(404).json({ error: "Loan not found" });
    }

    res.status(200).json(loan);
  } catch (err) {
    next(err);
  }
});

// US-03 (SCRUM-40): Register a new loan (Check-Out)
// POST /api/loans
router.post("/", async (req, res, next) => {
  try {
    const { reservationId, managerId, pickupTime, returnTime, condition, status } = req.body ?? {};

    if (!reservationId || !pickupTime) {
      return res.status(400).json({
        error: "Missing required fields: reservationId and pickupTime are required"
      });
    }

    if (!mongoose.isValidObjectId(reservationId)) {
      return res.status(400).json({ error: "Invalid reservationId" });
    }

    if (managerId !== undefined && managerId !== null && !mongoose.isValidObjectId(managerId)) {
      return res.status(400).json({ error: "Invalid managerId" });
    }

    const newLoan = await Loan.create({
      reservationId,
      managerId: managerId ?? null,
      pickupTime,
      returnTime: returnTime ?? null,
      condition: condition || "intact",
      status: status || "checked_out"
    });

    res.status(201).json(newLoan);
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
});

// US-04 (SCRUM-41): Update loan status (Return / Check-In)
// PUT /api/loans/:id
router.put("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid loan ID" });
    }

    const updatedLoan = await Loan.findByIdAndUpdate(id, req.body, {
      returnDocument: "after",
      runValidators: true
    });

    if (!updatedLoan) {
      return res.status(404).json({ error: "Loan not found" });
    }

    res.status(200).json(updatedLoan);
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
});

// US-05 (SCRUM-42): Delete a loan record
// DELETE /api/loans/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid loan ID" });
    }

    const deletedLoan = await Loan.findByIdAndDelete(id);
    if (!deletedLoan) {
      return res.status(404).json({ error: "Loan not found" });
    }

    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
