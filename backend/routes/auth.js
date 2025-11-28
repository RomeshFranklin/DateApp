// backend/routes/auth.js
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";

const router = express.Router();

// Cloudinary storage config for multer
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "profile_pics",
    allowed_formats: ["jpg", "jpeg", "png"]
  },
});

const upload = multer({ storage });

// REGISTER
router.post("/register", upload.single("profile"), async (req, res) => {
  try {
    const { mobile, name, dob, bio, password } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: "Profile picture is required" });
    }

    const existing = await User.findOne({ mobile });
    if (existing) {
      return res.status(400).json({ error: "Mobile already registered" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      mobile,
      name,
      dob,
      bio,
      password: hashed,
      profile_pic: req.file.path, // cloudinary url
      verified: true // later tie to OTP
    });

    return res.json({ message: "User registered", userId: user._id });
  } catch (err) {
    console.error("Register error:", err.message);
    return res.status(500).json({ error: "Server error" });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { mobile, password } = req.body;

    const user = await User.findOne({ mobile });
    if (!user) return res.status(400).json({ error: "User not found" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: "Wrong password" });

    if (!user.verified) {
      return res.status(403).json({ error: "User not verified" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        profile_pic: user.profile_pic
      }
    });
  } catch (err) {
    console.error("Login error:", err.message);
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;
