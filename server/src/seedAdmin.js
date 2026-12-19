import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import Admin from "./models/Admin.js";

try {
  await connectDB();
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password === "ChangeThisPassword123!")
    throw new Error("Set a unique ADMIN_EMAIL and strong ADMIN_PASSWORD in .env before seeding.");
  const existing = await Admin.findOne({ email: email.toLowerCase() });
  if (existing) {
    console.log("Admin already exists. No changes made.");
  } else {
    await Admin.create({
      name: process.env.ADMIN_NAME || "Zeenah Admin",
      email: email.toLowerCase(),
      password: await bcrypt.hash(password, 12)
    });
    console.log("Admin account created.");
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
