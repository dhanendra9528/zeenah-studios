import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  compareAtPrice: { type: Number, default: 0 },
  category: { type: String, required: true, trim: true },
  images: [{ type: String }],
  featured: { type: Boolean, default: false },
  inStock: { type: Boolean, default: true },
  stock: { type: Number, default: 0, min: 0 },
  reviews: [{ name: String, rating: { type: Number, min: 1, max: 5 }, comment: String, createdAt: { type: Date, default: Date.now } }]
}, { timestamps: true });

export default mongoose.model("Product", productSchema);
