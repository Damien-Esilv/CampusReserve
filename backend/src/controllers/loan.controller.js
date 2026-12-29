import mongoose from "mongoose";
import Loan from "../models/loan.model.js";
import Reservation from "../models/reservation.model.js";
import {
  isValidCondition,
  isValidDateValue,
  isValidLoan,
  isValidLoanTimeRange,
  isValidStatus
} from "../utils/loanValidation.js";

function isStaff(user) {
  return user?.role === "admin" || user?.role === "manager";
}

// US-01 (SCRUM-37): List all equipment loans (optionally filtered by status)
export async function listLoans(req, res, next) {
  try {
    const { status } = req.query ?? {};

    let filter = {};
    if (!isStaff(req.user)) {
      const userReservations = await Reservation.find({ userId: req.user.id }).select("_id");
      const reservationIds = userReservations.map((r) => r._id);
      filter = { reservationId: { $in: reservationIds } };
    }

    if (status !== undefined) {
      if (!isValidStatus(status)) {
        return res.status(400).json({ error: "Invalid status filter" });
      }
      const filteredLoans = await Loan.find(filter).byStatus(status).sort({ createdAt: -1 });
      return res.status(200).json(filteredLoans);
    }

    const loans = await Loan.find(filter).sort({ createdAt: -1 });
    res.status(200).json(loans);
  } catch (err) {
    next(err);
  }
}

// US-02 (SCRUM-39): Retrieve a loan by ID
export async function getLoanById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid loan ID" });
    }

    const loan = await Loan.findById(id);
    if (!loan) {
      return res.status(404).json({ error: "Loan not found" });
    }

    if (!isStaff(req.user)) {
      const reservation = await Reservation.findById(loan.reservationId).select("userId");
      if (!reservation || String(reservation.userId) !== String(req.user.id)) {
        return res.status(403).json({ error: "Forbidden: you can only view your own loans" });
      }
    }

    res.status(200).json(loan);
  } catch (err) {
    next(err);
  }
}

// US-03 (SCRUM-40): Register a new loan (Check-Out)
export async function createLoan(req, res, next) {
  try {
    const body = req.body ?? {};
    const { reservationId, managerId, pickupTime, returnTime, condition, status } = body;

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

    if (!isValidLoan(body)) {
      return res.status(400).json({ error: "Invalid loan payload" });
    }

    const newLoan = await Loan.create({
      reservationId,
      managerId: managerId !== undefined ? managerId : (req.user?.id ?? null),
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
}

// US-04 (SCRUM-41): Update loan status (Return / Check-In)
export async function updateLoan(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid loan ID" });
    }

    const updates = req.body ?? {};
    if (updates.reservationId !== undefined && !mongoose.isValidObjectId(updates.reservationId)) {
      return res.status(400).json({ error: "Invalid reservationId" });
    }
    if (
      updates.managerId !== undefined &&
      updates.managerId !== null &&
      !mongoose.isValidObjectId(updates.managerId)
    ) {
      return res.status(400).json({ error: "Invalid managerId" });
    }
    if (updates.pickupTime !== undefined && !isValidDateValue(updates.pickupTime)) {
      return res.status(400).json({ error: "Invalid pickupTime" });
    }
    if (
      updates.returnTime !== undefined &&
      updates.returnTime !== null &&
      !isValidDateValue(updates.returnTime)
    ) {
      return res.status(400).json({ error: "Invalid returnTime" });
    }
    if (updates.condition !== undefined && !isValidCondition(updates.condition)) {
      return res.status(400).json({ error: "Invalid condition" });
    }
    if (updates.status !== undefined && !isValidStatus(updates.status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const loan = await Loan.findById(id);
    if (!loan) {
      return res.status(404).json({ error: "Loan not found" });
    }

    const nextPickupTime = updates.pickupTime !== undefined ? updates.pickupTime : loan.pickupTime;
    const nextReturnTime = updates.returnTime !== undefined ? updates.returnTime : loan.returnTime;
    if (!isValidLoanTimeRange(nextPickupTime, nextReturnTime)) {
      return res.status(400).json({ error: "returnTime cannot be earlier than pickupTime" });
    }

    const allowedFields = [
      "reservationId",
      "managerId",
      "pickupTime",
      "returnTime",
      "condition",
      "status"
    ];
    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        loan[field] = updates[field];
      }
    }

    const updatedLoan = await loan.save();
    res.status(200).json(updatedLoan);
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
}

// US-05 (SCRUM-42): Delete a loan record
export async function deleteLoan(req, res, next) {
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
}
