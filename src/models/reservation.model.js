import mongoose from "mongoose";
import { RESERVATION_STATUSES, isValidTimeWindow } from "../utils/reservationValidation.js";

const reservationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    resourceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resource",
      required: true
    },
    startTime: {
      type: Date,
      required: true
    },
    endTime: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: RESERVATION_STATUSES,
      default: "pending"
    }
  },
  { timestamps: true }
);

// Mongoose middleware: a reservation must end after it starts (runs on create and on save)
reservationSchema.pre("save", async function () {
  if (!isValidTimeWindow(this.startTime, this.endTime)) {
    const err = new Error("endTime must be after startTime");
    err.name = "ValidationError";
    throw err;
  }
});

// Mongoose query helpers
reservationSchema.query.byStatus = function (status) {
  return this.where({ status });
};

reservationSchema.query.upcoming = function (from = new Date()) {
  return this.where({ startTime: { $gte: from }, status: { $ne: "cancelled" } });
};

const Reservation = mongoose.model("Reservation", reservationSchema);

export default Reservation;
