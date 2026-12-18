export interface User {
    id: number;
    name: string;
    email: string;
}

export interface Email {
    id: number;
    user_id: number;
    recipient: string;
    subject: string;
    body: string;
    scheduled_at: string;
    sent_at: string | null;
    status: "scheduled" | "processing" | "sent" | "failed";
    error_message: string | null;
    preview_url: string | null;
    created_at: string;
}

export interface LoginResponse {
    success: boolean;
    message: string;
    token: string;
    user: User;
}

export interface EmailResponse {
    success: boolean;
    emails: Email[];
}

export interface ScheduleEmailRequest {
    recipient: string;
    subject: string;
    body: string;
    scheduledAt: string;
}

export interface ScheduleEmailResponse {
    success: boolean;
    message: string;
    emailId: number;
    scheduledAt: string;
}