import { Router } from "express";
import StoreSettings from "../models/StoreSettings.js";
import Coupon from "../models/Coupon.js";
import { protect } from "../middleware/auth.js";
const r = Router();

r.get("/settings", async (_q, s) => {
  const x = await StoreSettings.findOne({ key: "main" }).lean();
  s.json({ settings: x || { instagramUrl: "", reelUrls: [], banners: [], offers: [], ads: [], slides: [], whatsappNumber: "", delivery: { fee: 0, freeAbove: 0, serviceablePincodes: [] } } });
});
r.put("/settings", protect, async (q, s) => {
  const allowed = ["instagramUrl", "reelUrls", "banners", "offers", "ads", "slides", "whatsappNumber", "delivery"];
  const patch = Object.fromEntries(allowed.filter(k => q.body[k] !== undefined).map(k => [k, q.body[k]]));
  const x = await StoreSettings.findOneAndUpdate({ key: "main" }, { $set: patch, $setOnInsert: { key: "main" } }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
  s.json({ settings: x });
});
r.post("/coupons/validate", async (q, s) => {
  const c = await Coupon.findOne({ code: String(q.body.code || "").toUpperCase(), active: true });
  if (!c || (c.expiresAt && c.expiresAt < new Date())) return s.status(404).json({ message: "Coupon is invalid or expired" });
  const subtotal = Number(q.body.subtotal || 0);
  if (subtotal < c.minOrder) return s.status(400).json({ message: `Minimum order is ₹${c.minOrder}` });
  const discount = Math.min(subtotal, c.type === "percent" ? subtotal * c.value / 100 : c.value);
  s.json({ code: c.code, discount, total: subtotal - discount });
});
r.get("/admin/coupons", protect, async (_q, s) => s.json({ coupons: await Coupon.find().sort({ createdAt: -1 }) }));
r.post("/admin/coupons", protect, async (q, s) => { const c = await Coupon.create({ ...q.body, code: String(q.body.code).toUpperCase() }); s.status(201).json({ coupon: c }); });
r.delete("/admin/coupons/:id", protect, async (q, s) => { await Coupon.findByIdAndDelete(q.params.id); s.json({ ok: true }); });
r.get("/delivery/:pincode", async (q, s) => {
  const x = await StoreSettings.findOne({ key: "main" }); const list = x?.delivery?.serviceablePincodes || [];
  const valid = /^\d{6}$/.test(q.params.pincode);
  s.json({ valid, serviceable: valid && (!list.length || list.includes(q.params.pincode)), fee: x?.delivery?.fee || 0, freeAbove: x?.delivery?.freeAbove || 0 });
});
r.get("/admin/analytics", protect, async (_q, s) => {
  const Order = (await import("../models/Order.js")).default; const Product = (await import("../models/Product.js")).default;
  const [orders, products] = await Promise.all([Order.find(), Product.find()]);
  s.json({ totalOrders: orders.length, revenue: orders.filter(o => o.status !== "cancelled").reduce((a, o) => a + o.total, 0), newOrders: orders.filter(o => o.status === "new").length, lowStock: products.filter(p => p.stock <= 5).length, products: products.length });
});
export default r;
