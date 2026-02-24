const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  unitPrice: { type: Number, required: true },     // ✅ IMPORTANT
  taxPercent: { type: Number, required: true },    // ✅ IMPORTANT
  cgst: { type: Number, default: 0 },
  sgst: { type: Number, default: 0 },
  igst: { type: Number, default: 0 }
});

const invoiceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true
    },
    invoiceNumber: { type: String, required: true },

    invoiceDate: { type: Date, required: true },
    dueDate: { type: Date, required: true },

    sellerState: { type: String, required: true },
    placeOfSupply: { type: String, required: true },

    items: [itemSchema],

    subtotal: { type: Number, required: true },
    totalTax: { type: Number, required: true },
    totalCGST: { type: Number, default: 0 },
    totalSGST: { type: Number, default: 0 },
    totalIGST: { type: Number, default: 0 },

    grandTotal: { type: Number, required: true },

    status: {
      type: String,
      enum: ["Unpaid", "Paid", "Overdue"],
      default: "Unpaid"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Invoice", invoiceSchema);