import mongoose from "mongoose";

const propertySchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: ["PG", "HOSTEL"],
      required: true,
    },

    gender: {
      type: String,
      enum: ["MALE", "FEMALE", "COED"],
      required: true,
    },

    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE"],
      default: "ACTIVE"
    }
  },
  {
    timestamps: true,
  }
);

// Student feed (ACTIVE, newest first) and owner property list
propertySchema.index({ status: 1, createdAt: -1 });
propertySchema.index({ owner: 1, createdAt: -1 });

const Property = mongoose.model("Property", propertySchema);

export default Property;