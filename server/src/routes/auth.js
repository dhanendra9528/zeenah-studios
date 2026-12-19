import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "Email and password are required" });
  const admin = await Admin.findOne({ email: email.toLowerCase() });
  if (!admin || !(await bcrypt.compare(password, admin.password)))
    return res.status(401).json({ message: "Invalid email or password" });
  const token = jwt.sign({ id: admin._id, email: admin.email }, process.env.JWT_SECRET, { expiresIn: "12h" });
  res.json({ token, admin: { name: admin.name, email: admin.email } });
});

router.get("/me", protect, async (req, res) => {
  const admin = await Admin.findById(req.admin.id).select("name email");
  if (!admin) return res.status(401).json({ message: "Admin not found" });
  res.json({ admin });
});

export default router;
