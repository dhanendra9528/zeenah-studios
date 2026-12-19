import { Router } from "express";
import Product from "../models/Product.js";
import { protect } from "../middleware/auth.js";

const router = Router();
const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

router.get("/", async (req, res) => {
  const { category, search, featured, sort } = req.query;
  const filter = { inStock: true };
  if (category && category !== "All") filter.category = category;
  if (featured === "true") filter.featured = true;
  if (search) filter.$or = [
    { name: { $regex: search, $options: "i" } },
    { description: { $regex: search, $options: "i" } }
  ];
  let query = Product.find(filter);
  if (sort === "price-low") query = query.sort({ price: 1 });
  else if (sort === "price-high") query = query.sort({ price: -1 });
  else query = query.sort({ createdAt: -1 });
  res.json({ products: await query });
});

router.post("/:id/reviews", async (req,res)=>{const rating=Number(req.body.rating);if(rating<1||rating>5||!req.body.name||!req.body.comment)return res.status(400).json({message:"Name, rating and review are required"});const product=await Product.findByIdAndUpdate(req.params.id,{$push:{reviews:{name:String(req.body.name).slice(0,60),rating,comment:String(req.body.comment).slice(0,1000)}}},{new:true});if(!product)return res.status(404).json({message:"Product not found"});res.status(201).json({reviews:product.reviews})});

router.get("/admin/all", protect, async (_req, res) => {
  res.json({ products: await Product.find().sort({ createdAt: -1 }) });
});

router.post("/", protect, async (req, res) => {
  const data = req.body;
  const slug = `${slugify(data.name || "product")}-${Date.now().toString().slice(-6)}`;
  const product = await Product.create({ ...data, inStock: data.inStock !== false && Number(data.stock) > 0, slug });
  res.status(201).json({ product });
});

router.put("/:id", protect, async (req, res) => {
  const update = { ...req.body };
  if (update.stock !== undefined || update.inStock !== undefined) {
    const current = await Product.findById(req.params.id);
    if (!current) return res.status(404).json({ message: "Product not found" });
    const nextStock = update.stock === undefined ? current.stock : Number(update.stock);
    const visible = update.inStock === undefined ? current.inStock : update.inStock;
    update.inStock = Boolean(visible) && nextStock > 0;
  }
  const product = await Product.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json({ product });
});

router.delete("/:id", protect, async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json({ message: "Product deleted" });
});

export default router;
