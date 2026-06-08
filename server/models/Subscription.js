const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: "Plan", required: true },
    status: {
      type: String,
      enum: ["active", "trialing", "past_due", "cancelled"],
      default: "active",
    },
    renewalDate: { type: Date, required: true },
    seatsUsed: { type: Number, default: 1 },
    paymentMethod: { type: String, default: "Visa ending 4242" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Subscription", subscriptionSchema);
