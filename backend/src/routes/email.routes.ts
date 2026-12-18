import express from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "../config/db";
import {
    authenticate,
    AuthRequest
} from "../middleware/auth";
import { scheduleEmail } from "../queues/email.queue";

const router = express.Router();

// Schedule a new email
router.post("/", authenticate, async (req: AuthRequest, res) => {
    try {
        const { recipient, subject, body, scheduledAt } = req.body;

        if (
            typeof recipient !== "string" ||
            !recipient.includes("@") ||
            typeof subject !== "string" ||
            !subject.trim() ||
            typeof body !== "string" ||
            !body.trim() ||
            typeof scheduledAt !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const scheduledDate = new Date(scheduledAt);

        if (
            isNaN(scheduledDate.getTime()) ||
            scheduledDate.getTime() <= Date.now()
        ) {
            return res.status(400).json({
                success: false,
                message: "Select a valid future date and time"
            });
        }

        const userId = req.user!.id;

        const [result] = await db.query<ResultSetHeader>(
            `INSERT INTO emails
            (user_id, recipient, subject, body, scheduled_at, status)
            VALUES (?, ?, ?, ?, ?, 'scheduled')`,
            [
                userId,
                recipient.trim(),
                subject.trim(),
                body,
                scheduledDate
            ]
        );

        const emailId = result.insertId;

        try {
            await scheduleEmail(emailId, scheduledDate);
        } catch (error) {
            console.error("Queue scheduling error:", error);

            return res.status(503).json({
                success: false,
                emailId,
                message: "Email saved but queue scheduling is pending"
            });
        }

        res.status(201).json({
            success: true,
            message: "Email scheduled successfully",
            emailId,
            scheduledAt: scheduledDate.toISOString()
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to schedule email"
        });
    }
});

// Get all emails belonging to the logged-in user
router.get("/", authenticate, async (req: AuthRequest, res) => {
    try {
        const [emails] = await db.query<RowDataPacket[]>(
            `SELECT * FROM emails
             WHERE user_id = ?
             ORDER BY scheduled_at DESC`,
            [req.user!.id]
        );

        res.json({
            success: true,
            emails
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch emails"
        });
    }
});

// Get scheduled emails
router.get("/scheduled", authenticate, async (req: AuthRequest, res) => {
    try {
        const [emails] = await db.query<RowDataPacket[]>(
            `SELECT * FROM emails
             WHERE user_id = ?
             AND status IN ('scheduled', 'processing')
             ORDER BY scheduled_at ASC`,
            [req.user!.id]
        );

        res.json({
            success: true,
            emails
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch scheduled emails"
        });
    }
});

// Get sent emails
router.get("/sent", authenticate, async (req: AuthRequest, res) => {
    try {
        const [emails] = await db.query<RowDataPacket[]>(
            `SELECT * FROM emails
             WHERE user_id = ?
             AND status = 'sent'
             ORDER BY sent_at DESC`,
            [req.user!.id]
        );

        res.json({
            success: true,
            emails
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch sent emails"
        });
    }
});

export default router;