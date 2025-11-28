// backend/server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import { createServer } from "http";
import { Server } from "socket.io";

import User from "./models/User.js";
import Message from "./models/Message.js";

import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import chatRoutes from "./routes/chat.js";

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// REST API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", chatRoutes);

const server = createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

// Mapping: socket.id -> userId
const onlineUsers = new Map();

io.on("connection", (socket) => {
  console.log("🔌 New socket connected:", socket.id);

  // When frontend tells us who this socket belongs to
  socket.on("registerUser", async (userId) => {
    onlineUsers.set(socket.id, userId);
    await User.findByIdAndUpdate(userId, { online: true });
    console.log("User online:", userId);
    io.emit("userStatusChange", { userId, online: true });
  });

  // Receive chat message
  socket.on("sendMessage", async (data) => {
    const { from, to, text } = data;

    // Save to DB
    const msg = await Message.create({
      sender: from,
      receiver: to,
      message: text
    });

    // Send to all clients (or only to participants if you like)
    io.emit("receiveMessage", msg);
  });

  // Audio call signaling (simple)
  socket.on("callUser", (data) => {
    // data: { toUserId, fromUserId, signal }
    io.emit("incomingCall", data);
  });

  socket.on("answerCall", (data) => {
    // data: { toUserId, fromUserId, signal }
    io.emit("callAnswered", data);
  });

  socket.on("disconnect", async () => {
    const userId = onlineUsers.get(socket.id);
    if (userId) {
      onlineUsers.delete(socket.id);
      await User.findByIdAndUpdate(userId, {
        online: false,
        last_seen: new Date()
      });
      io.emit("userStatusChange", { userId, online: false });
    }
    console.log("❌ Socket disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

