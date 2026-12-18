import { Queue } from "bullmq";
import dotenv from "dotenv";

dotenv.config();

export interface EmailJobData {
    emailId: number;
}

export const emailQueue = new Queue<EmailJobData>(
    "email-queue",
    {
        connection: {
            host: process.env.REDIS_HOST || "127.0.0.1",
            port: Number(process.env.REDIS_PORT || 6379),
            maxRetriesPerRequest: 1
        },

        defaultJobOptions: {
            attempts: 3,

            backoff: {
                type: "exponential",
                delay: 5000
            },

            removeOnComplete: true,
            removeOnFail: false
        }
    }
);

export async function scheduleEmail(
    emailId: number,
    scheduledAt: Date
) {
    const delay = Math.max(
        scheduledAt.getTime() - Date.now(),
        0
    );

    const job = await emailQueue.add(
        "send-email",
        { emailId },
        {
            delay: delay,
            jobId: `email-${emailId}`
        }
    );

    console.log("Email scheduled:", job.id);

    return job;
}