const mongoose = require("mongoose");

const planSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    price: { type: Number, required: true },
    interval: { type: String, enum: ["month", "year"], default: "month" },
    seats: { type: Number, required: true },
    features: [{ type: String }],
    isPopular: { type: Boolean, default: false },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Plan", planSchema);
