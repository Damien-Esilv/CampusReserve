import mongoose from "mongoose";

const resourceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      trim: true
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "capacity must be a positive integer"
      }
    },
    location: {
      type: String,
      required: true,
      trim: true
    },
    status: {
      type: String,
      required: true,
      trim: true,
      default: "available"
    }
  },
  { timestamps: true }
);

// Mongoose middleware: normalize strings and enforce positive integer capacity
resourceSchema.pre("save", async function () {
  if (typeof this.name === "string") this.name = this.name.trim();
  if (typeof this.category === "string") this.category = this.category.trim();
  if (typeof this.location === "string") this.location = this.location.trim();
  if (typeof this.status === "string") this.status = this.status.trim();

  if (!Number.isInteger(this.capacity) || this.capacity <= 0) {
    const err = new Error("capacity must be a positive integer");
    err.name = "ValidationError";
    throw err;
  }
});

// Mongoose query helpers
resourceSchema.query.byCategory = function (category) {
  return this.where({ category });
};

resourceSchema.query.available = function () {
  return this.where({ status: "available" });
};

const Resource = mongoose.model("Resource", resourceSchema);

export default Resource;
