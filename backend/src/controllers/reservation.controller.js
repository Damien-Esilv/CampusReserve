import mongoose from "mongoose";
import Reservation from "../models/reservation.model.js";
import { isValidStatus, isValidTimeWindow } from "../utils/reservationValidation.js";

const EDITABLE_FIELDS = ["userId", "resourceId", "startTime", "endTime", "status"];

function isStaff(user) {
  return user?.role === "admin" || user?.role === "manager";
}

// Returns an error message for the first invalid field that is present, otherwise null
function findInvalidField(data) {
  for (const field of ["userId", "resourceId"]) {
    if (data[field] !== undefined && !mongoose.isObjectIdOrHexString(data[field])) {
      return `Invalid ${field}`;
    }
  }
  if (data.status !== undefined && !isValidStatus(data.status)) {
    return "Invalid status";
  }
  return null;
}

function handleError(err, res, next) {
  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({ error: err.message });
  }
  next(err);
}

// US-01 (SCRUM-38): View all reservations, optionally filtered by ?status=
export async function listReservations(req, res, next) {
  try {
    const { status } = req.query ?? {};
    if (status !== undefined && !isValidStatus(status)) {
      return res.status(400).json({ error: "Invalid status filter" });
    }

    const filter = isStaff(req.user) ? {} : { userId: req.user.id };
    const query = Reservation.find(filter);
    if (status !== undefined) {
      query.byStatus(status);
    }

    res.status(200).json(await query.sort({ startTime: 1 }));
  } catch (err) {
    next(err);
  }
}

// US-02 (SCRUM-43): View single reservation details
export async function getReservationById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({ error: "Invalid reservation ID" });
    }

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({ error: "Reservation not found" });
    }

    if (!isStaff(req.user) && String(reservation.userId) !== String(req.user.id)) {
      return res.status(403).json({ error: "Forbidden: you can only view your own reservations" });
    }

    res.status(200).json(reservation);
  } catch (err) {
    next(err);
  }
}

// US-03 (SCRUM-44): Create a new reservation
export async function createReservation(req, res, next) {
  try {
    const { userId, resourceId, startTime, endTime, status } = req.body ?? {};
    const staff = isStaff(req.user);
    const effectiveUserId = staff ? userId : req.user.id;
    const effectiveStatus = staff ? status : "pending";

    if (!effectiveUserId || !resourceId || !startTime || !endTime) {
      return res.status(400).json({
        error: "Missing required fields: userId, resourceId, startTime and endTime are required"
      });
    }

    const invalid = findInvalidField({
      userId: effectiveUserId,
      resourceId,
      status: effectiveStatus
    });
    if (invalid) {
      return res.status(400).json({ error: invalid });
    }

    if (!isValidTimeWindow(startTime, endTime)) {
      return res.status(400).json({
        error: "Invalid date range: startTime and endTime must be valid dates with endTime after startTime"
      });
    }

    const reservation = await Reservation.create({
      userId: effectiveUserId,
      resourceId,
      startTime,
      endTime,
      status: effectiveStatus
    });
    res.status(201).json(reservation);
  } catch (err) {
    handleError(err, res, next);
  }
}

// US-04 (SCRUM-45): Update a reservation
export async function updateReservation(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({ error: "Invalid reservation ID" });
    }

    const body = req.body ?? {};
    const invalid = findInvalidField(body);
    if (invalid) {
      return res.status(400).json({ error: invalid });
    }

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({ error: "Reservation not found" });
    }

    const staff = isStaff(req.user);
    if (!staff) {
      if (String(reservation.userId) !== String(req.user.id)) {
        return res.status(403).json({ error: "Forbidden: you can only modify your own reservations" });
      }
      if (body.status === "confirmed") {
        return res.status(403).json({ error: "Only managers or admins can confirm reservations" });
      }
    }

    for (const field of EDITABLE_FIELDS) {
      if (!staff && field === "userId") continue;
      if (body[field] !== undefined) {
        reservation.set(field, body[field]);
      }
    }

    // save() (and not findByIdAndUpdate) so that the pre-save middleware also runs on updates
    await reservation.save();
    res.status(200).json(reservation);
  } catch (err) {
    handleError(err, res, next);
  }
}

// US-05 (SCRUM-46): Delete a reservation
export async function deleteReservation(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({ error: "Invalid reservation ID" });
    }

    if (!isStaff(req.user)) {
      const reservation = await Reservation.findById(id);
      if (!reservation) {
        return res.status(404).json({ error: "Reservation not found" });
      }
      if (String(reservation.userId) !== String(req.user.id)) {
        return res.status(403).json({ error: "Forbidden: you can only delete your own reservations" });
      }
      await Reservation.findByIdAndDelete(id);
      return res.status(204).end();
    }

    const deleted = await Reservation.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: "Reservation not found" });
    }

    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
