
import mongoose from "mongoose";
import crypto from "crypto";
const MemberSchema = new mongoose.Schema(
  {
    // User Account Reference
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    qrCodeId: {
  type: String,
  unique: true,
  sparse: true,
  immutable: true,
},

    // Personal Information
    dateOfBirth: {
      type: Date,
    },

    gender: {
      type: String,
      enum: ["male", "female", "other"],
    },

    address: {
      type: String,
      trim: true,
    },

    // Emergency Contact
    emergencyContact: {
      name: {
        type: String,
        trim: true,
      },
      phone: {
        type: String,
        trim: true,
      },
      relationship: {
        type: String,
        trim: true,
      },
    },

    // Membership Information
    membershipPlanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MembershipPlan",
    },

    membershipStartDate: {
      type: Date,
    },

    membershipEndDate: {
      type: Date,
    },

    membershipStatus: {
      type: String,
      enum: ["pending", "active", "expired", "paused", "cancelled"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

MemberSchema.pre("save", async function () {
  if (!this.qrCodeId) {
    this.qrCodeId = `ZEN-${crypto.randomUUID()}`;
  }
});

const Member =
  mongoose.models.Member || mongoose.model("Member", MemberSchema);

export default Member;
