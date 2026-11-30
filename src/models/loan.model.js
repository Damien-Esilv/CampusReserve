import mongoose from "mongoose";

const loanSchema = new mongoose.Schema(
  {
    reservationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Reservation",
      required: true
    },
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    pickupTime: {
      type: Date,
      required: true
    },
    returnTime: {
      type: Date,
      default: null
    },
    condition: {
      type: String,
      enum: ["intact", "damaged", "missing"],
      default: "intact"
    },
    status: {
      type: String,
      enum: ["checked_out", "returned", "overdue"],
      default: "checked_out"
    }
  },
  { timestamps: true }
);

const Loan = mongoose.model("Loan", loanSchema);

export default Loan;
