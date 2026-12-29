import mongoose from "mongoose";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    role: {
      type: String,
      enum: ["student", "manager", "admin", "teacher"],
      default: "student"
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active"
    },
    passwordHash: {
      type: String,
      select: false
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      }
    }
  }
);

// Mongoose middleware: normalize fields and validate email format before saving
userSchema.pre("save", async function () {
  if (typeof this.name === "string") {
    this.name = this.name.trim();
  }
  if (typeof this.email === "string") {
    this.email = this.email.trim().toLowerCase();
  }

  if (!this.email || !EMAIL_REGEX.test(this.email)) {
    const err = new Error("Invalid email format");
    err.name = "ValidationError";
    throw err;
  }
});

// Mongoose query helpers
userSchema.query.byRole = function (role) {
  return this.where({ role });
};

userSchema.query.byStatus = function (status) {
  return this.where({ status });
};

userSchema.query.active = function () {
  return this.where({ status: "active" });
};

const User = mongoose.model("User", userSchema);

export default User;
