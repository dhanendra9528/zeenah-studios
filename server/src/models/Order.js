import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true },
  customer: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    note: { type: String, default: "" }
  },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    name: String,
    price: Number,
    quantity: Number
  }],
  subtotal: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  delivery: { type: Number, default: 0 },
  total: { type: Number, required: true },
  paymentMethod: { type: String, enum: ["whatsapp", "razorpay"], default: "whatsapp" },
  paymentId: { type: String, default: "" },
  status: { type: String, enum: ["new", "confirmed", "shipped", "delivered", "cancelled"], default: "new" }
}, { timestamps: true });

export default mongoose.model("Order", orderSchema);
