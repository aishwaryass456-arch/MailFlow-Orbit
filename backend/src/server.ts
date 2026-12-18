
import "dotenv/config";

import express from "express";
import cors from "cors";

import db from "./config/db";
import redis from "./config/redis";

import authRoutes from "./routes/auth.routes";
import emailRoutes from "./routes/email.routes";

import { startScheduler } from "./services/scheduler";

const app = express();

const PORT = Number(process.env.PORT || 5000);

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  })
);

app.use(express.json());

// Backend testing
app.get("/", (req, res) => {
  res.json({
    success: true,
    application: "MailFlow",
    message: "Backend is running successfully",
  });
});

// MySQL connection testing
app.get("/api/database-test", async (req, res) => {
  try {
    await db.query("SELECT 1");

    res.json({
      success: true,
      message: "MySQL connected successfully",
    });
  } catch (error) {
    console.error("Database test failed:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// Redis connection testing
app.get("/api/redis-test", async (req, res) => {
  try {
    const result = await redis.ping();

    res.json({
      success: true,
      message: "Redis connected successfully",
      response: result,
    });
  } catch (error) {
    console.error("Redis test failed:", error);

    res.status(500).json({
      success: false,
      message: "Redis connection failed",
    });
  }
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/emails", emailRoutes);

// Start backend server
async function startServer(): Promise<void> {
  try {
    // Check MySQL
    await db.query("SELECT 1");
    console.log("MySQL connected successfully!");

    // Check Redis
    await redis.ping();
    console.log("Redis connected successfully!");

    const server = app.listen(PORT, () => {
      console.log(
        `MailFlow Backend running on http://localhost:${PORT}`
      );

      // Start automatic email recovery
      const recoveryTimer = startScheduler();

      server.on("close", () => {
        clearInterval(recoveryTimer);
      });
    });

    server.on("error", (error) => {
      console.error("Server error:", error);
      process.exit(1);
    });
  } catch (error) {
    console.error("Backend startup failed:", error);
    process.exit(1);
  }
}

void startServer();
