import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    sharing: {
      type: Number,
      required: true,
      min: 1,
    },

    availability: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Feed lookup: rooms per property, open rooms first, cheapest first
roomSchema.index({ property: 1, availability: -1, price: 1 });

const Room = mongoose.model("Room", roomSchema);

export default Room;