import { Router } from "express";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.post("/", async (req, res) => {
  const { customer, items } = req.body;
  const required = ["name", "phone", "address", "city", "state", "pincode"];
  if (!customer || required.some(k => !String(customer[k] || "").trim()))
    return res.status(400).json({ message: "Please complete all required customer details" });
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ message: "Your cart is empty" });

  const orderItems = [];
  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product || !product.inStock) return res.status(400).json({ message: "A selected product is unavailable" });
    const quantity = Math.max(1, Math.min(20, Number(item.quantity) || 1));
    orderItems.push({ product: product._id, name: product.name, price: product.price, quantity });
  }
  const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  let discount = 0;
  if (req.body.couponCode) { const Coupon=(await import("../models/Coupon.js")).default; const c=await Coupon.findOne({code:String(req.body.couponCode).toUpperCase(),active:true}); if(c && (!c.expiresAt||c.expiresAt>=new Date()) && subtotal>=c.minOrder) discount=Math.min(subtotal,c.type==="percent"?subtotal*c.value/100:c.value); }
  const Settings=(await import("../models/StoreSettings.js")).default; const settings=await Settings.findOne({key:"main"});
  const delivery=(settings?.delivery?.freeAbove>0 && subtotal>=settings.delivery.freeAbove)?0:(settings?.delivery?.fee||0);
  const total = Math.max(0,subtotal-discount+delivery);
  const orderNumber = `ZS-${Date.now().toString().slice(-8)}`;
  
  if(settings?.delivery?.serviceablePincodes?.length && !settings.delivery.serviceablePincodes.includes(customer.pincode)) return res.status(400).json({message:"Sorry, delivery is not available at this PIN code"});
  for (const item of orderItems) { const p=await Product.findById(item.product); if(p.stock<item.quantity) return res.status(400).json({message:`Insufficient stock for ${p.name}`}); }
  const order = await Order.create({ orderNumber, customer, items: orderItems, total, subtotal, discount, delivery });
  for (const item of orderItems) { const updated=await Product.findByIdAndUpdate(item.product,{$inc:{stock:-item.quantity}},{new:true}); if(updated) { updated.inStock=updated.stock>0; await updated.save(); } }
  const configuredNumber = settings?.whatsappNumber || process.env.WHATSAPP_NUMBER || "91XXXXXXXXXX";
  const number = configuredNumber.replace(/\D/g, "");
  const lines = [
    `Hello Zeenah Studios! I would like to place an order.`,
    `Order: ${orderNumber}`,
    ...orderItems.map(i => `${i.name} x ${i.quantity} - Rs. ${i.price * i.quantity}`),
    `Subtotal: Rs. ${subtotal}`, discount ? `Discount: Rs. ${discount}` : "", `Delivery: Rs. ${delivery}`, `Total: Rs. ${total}`,
    `Name: ${customer.name}`, `Phone: ${customer.phone}`,
    `Address: ${customer.address}, ${customer.city}, ${customer.state} - ${customer.pincode}`,
    customer.note ? `Note: ${customer.note}` : ""
  ].filter(Boolean);
  const whatsappUrl = `https://wa.me/${number.length >= 10 ? number : ""}?text=${encodeURIComponent(lines.join("\n"))}`;
  res.status(201).json({ orderNumber, total, whatsappUrl });
});

router.get("/track/:orderNumber", async (req,res)=>{ const order=await Order.findOne({orderNumber:req.params.orderNumber}).select("orderNumber status createdAt items total"); if(!order)return res.status(404).json({message:"Order not found"}); res.json({order}); });

router.get("/", protect, async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 }).limit(200);
  res.json({ orders });
});

router.patch("/:id/status", protect, async (req, res) => {
  const allowed = ["new", "confirmed", "shipped", "delivered", "cancelled"];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid status" });
  const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json({ order });
});

export default router;
