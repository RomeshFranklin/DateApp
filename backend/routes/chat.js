// backend/routes/chat.js
import express from "express";
import Message from "../models/Message.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Get chat history with one user
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const otherUserId = req.params.id;
    const msgs = await Message.find({
      $or: [
        { sender: req.userId, receiver: otherUserId },
        { sender: otherUserId, receiver: req.userId }
      ]
    }).sort({ timestamp: 1 });

    res.json(msgs);
  } catch (err) {
    res.status(500).json({ error: "Error getting messages" });
  }
});

export default router;
