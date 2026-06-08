const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    invoiceNumber: { type: String, required: true, unique: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ["paid", "open", "failed"], default: "open" },
    issuedAt: { type: Date, default: Date.now },
    paidAt: Date,
  },
  { timestamps: true },
);

module.exports = mongoose.model("Invoice", invoiceSchema);
