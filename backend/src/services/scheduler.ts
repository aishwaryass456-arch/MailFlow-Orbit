import { RowDataPacket } from "mysql2";
import db from "../config/db";
import {
    emailQueue,
    scheduleEmail
} from "../queues/email.queue";

interface PendingEmail extends RowDataPacket {
    id: number;
    scheduled_at: Date;
}

let recovering = false;

// Recover emails missing from the Redis queue
export async function recoverScheduledEmails() {

    if (recovering) {
        return;
    }

    recovering = true;

    try {

        const [emails] = await db.query<PendingEmail[]>(`
            SELECT id, scheduled_at
            FROM emails
            WHERE status IN ('scheduled', 'processing')
            ORDER BY scheduled_at ASC
        `);

        let recovered = 0;

        for (const email of emails) {

            const jobId = `email-${email.id}`;

            const existingJob =
                await emailQueue.getJob(jobId);

            if (existingJob) {
                continue;
            }

            // Recheck status before recovering
            const [records] = await db.query<RowDataPacket[]>(
                `SELECT status FROM emails WHERE id = ?`,
                [email.id]
            );

            if (
                records.length === 0 ||
                records[0].status === "sent" ||
                records[0].status === "failed"
            ) {
                continue;
            }

            await scheduleEmail(
                email.id,
                new Date(email.scheduled_at)
            );

            recovered++;

            console.log(
                "Recovered email:", email.id
            );
        }

        console.log(
            `Recovery completed. Recovered ${recovered} emails.`
        );

    } catch (error) {

        console.error(
            "Email recovery failed:",
            error
        );

    } finally {

        recovering = false;
    }
}

// Start automatic recovery
export function startScheduler() {

    console.log("MailFlow Recovery Service Started");

    void recoverScheduledEmails();

    return setInterval(() => {

        void recoverScheduledEmails();

    }, 30000);
}