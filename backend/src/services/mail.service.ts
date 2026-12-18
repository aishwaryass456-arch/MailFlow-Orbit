import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// Create SMTP transporter
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.ethereal.email",
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    requireTLS: true,

    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

// Send email
export async function sendEmail(
    recipient: string,
    subject: string,
    body: string
) {
    const info = await transporter.sendMail({
        from: `"MailFlow" <${process.env.SMTP_USER}>`,
        to: recipient,
        subject: subject,
        text: body
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);

    console.log("Email sent successfully");
    console.log("Message ID:", info.messageId);
    console.log("Preview URL:", previewUrl);

    return {
        messageId: info.messageId,
        previewUrl: previewUrl || null
    };
}

// Verify SMTP connection
export async function verifySMTP() {
    await transporter.verify();

    console.log("SMTP connected successfully");
}