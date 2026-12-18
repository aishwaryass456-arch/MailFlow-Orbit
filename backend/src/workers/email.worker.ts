import { Worker } from "bullmq";
import { RowDataPacket } from "mysql2";
import dotenv from "dotenv";
import db from "../config/db";
import { sendEmail, verifySMTP } from "../services/mail.service";
import type { EmailJobData } from "../queues/email.queue";

dotenv.config();

interface EmailRecord extends RowDataPacket {
    id: number;
    recipient: string;
    subject: string;
    body: string;
    status: string;
}

const worker = new Worker<EmailJobData>(
    "email-queue",

    async (job) => {

        const emailId = job.data.emailId;

        const [rows] = await db.query<EmailRecord[]>(
            "SELECT * FROM emails WHERE id = ?",
            [emailId]
        );

        if (rows.length === 0) {
            throw new Error("Email not found");
        }

        const email = rows[0];

        // Skip already sent emails
        if (email.status === "sent") {
            return;
        }

        await db.query(
            "UPDATE emails SET status = 'processing' WHERE id = ?",
            [emailId]
        );

        try {

            const result = await sendEmail(
                email.recipient,
                email.subject,
                email.body
            );

            await db.query(
                `UPDATE emails
                 SET status = 'sent',
                     sent_at = UTC_TIMESTAMP(3),
                     preview_url = ?,
                     error_message = NULL
                 WHERE id = ?`,
                [result.previewUrl, emailId]
            );

            console.log("Email sent:", emailId);

            return result;

        } catch (error) {

            const message =
                error instanceof Error
                    ? error.message
                    : "Unknown error";

            const finalAttempt =
                job.attemptsMade + 1 >=
                (job.opts.attempts || 1);

            await db.query(
                `UPDATE emails
                 SET status = ?, error_message = ?
                 WHERE id = ?`,
                [
                    finalAttempt ? "failed" : "scheduled",
                    message,
                    emailId
                ]
            );

            throw error;
        }
    },

    {
        connection: {
            host: process.env.REDIS_HOST || "127.0.0.1",
            port: Number(process.env.REDIS_PORT || 6379),
            maxRetriesPerRequest: null
        },

        concurrency: Number(
            process.env.EMAIL_CONCURRENCY || 5
        ),

        limiter: {
            max: Number(
                process.env.EMAIL_RATE_LIMIT || 10
            ),
            duration: Number(
                process.env.EMAIL_RATE_DURATION || 60000
            )
        },

        autorun: false
    }
);

worker.on("completed", (job) => {
    console.log(`Job ${job.id} completed`);
});

worker.on("failed", (job, error) => {
    console.error(`Job ${job?.id} failed:`, error.message);
});

worker.on("error", (error) => {
    console.error("Worker error:", error.message);
});

async function startWorker() {

    await db.query("SELECT 1");

    await verifySMTP();

    await worker.waitUntilReady();

    console.log("MailFlow Email Worker Started");

    await worker.run();
}

startWorker().catch((error) => {
    console.error("Worker startup failed:", error);
    process.exit(1);
});

async function shutdown() {
    await worker.close();
    await db.end();
    process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);