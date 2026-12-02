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

// Mongoose middleware: auto-fill returnTime when marked returned and enforce time order
loanSchema.pre("save", async function () {
  if (this.status === "returned" && !this.returnTime) {
    this.returnTime = new Date();
  }

  if (this.returnTime && this.pickupTime && this.returnTime < this.pickupTime) {
    const err = new Error("returnTime cannot be earlier than pickupTime");
    err.name = "ValidationError";
    throw err;
  }
});

// Mongoose query helpers
loanSchema.query.byStatus = function (status) {
  return this.where({ status });
};

loanSchema.query.active = function () {
  return this.where({ status: { $in: ["checked_out", "overdue"] } });
};

const Loan = mongoose.model("Loan", loanSchema);

export default Loan;
