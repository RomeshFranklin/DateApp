// backend/models/User.js
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  mobile: { type: String, unique: true, required: true },
  name: { type: String, required: true },
  dob: { type: Date, required: true },
  bio: { type: String, default: "" },
  password: { type: String, required: true },
  profile_pic: { type: String, required: true }, // Cloudinary URL
  verified: { type: Boolean, default: true },    // later tie to OTP
  online: { type: Boolean, default: false },
  last_seen: { type: Date, default: Date.now },
  created_at: { type: Date, default: Date.now }
});

export default mongoose.model("User", userSchema);
