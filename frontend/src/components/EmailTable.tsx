
import {
    Mail,
    Clock,
    CheckCircle2,
    CircleAlert,
    LoaderCircle,
    ExternalLink,
    Inbox,
    RefreshCw
} from "lucide-react";

import type { Email } from "../types";
import Button from "./Button";

interface EmailTableProps {
    emails: Email[];
    loading: boolean;
    error?: string;
    onRefresh: () => void;
}

const EmailTable = ({
    emails,
    loading,
    error,
    onRefresh
}: EmailTableProps) => {

    const formatDate = (date: string | null) => {

        if (!date) return "—";

        const value = new Date(date);

        if (isNaN(value.getTime())) return "—";

        return value.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });
    };

    const getDeliveryDelay = (email: Email) => {

        if (!email.sent_at) return "—";

        const scheduled = new Date(
            email.scheduled_at
        ).getTime();

        const sent = new Date(
            email.sent_at
        ).getTime();

        const delay = (sent - scheduled) / 1000;

        if (!Number.isFinite(delay)) return "—";

        return `${delay.toFixed(1)} sec`;
    };

    const getStatus = (status: Email["status"]) => {

        switch (status) {

            case "scheduled":
                return (
                    <span className="email-status status-scheduled">
                        <Clock size={14} />
                        Scheduled
                    </span>
                );

            case "processing":
                return (
                    <span className="email-status status-processing">
                        <LoaderCircle
                            size={14}
                            className="spinner"
                        />
                        Processing
                    </span>
                );

            case "sent":
                return (
                    <span className="email-status status-sent">
                        <CheckCircle2 size={14} />
                        Sent
                    </span>
                );

            case "failed":
                return (
                    <span className="email-status status-failed">
                        <CircleAlert size={14} />
                        Failed
                    </span>
                );
        }
    };

    if (loading) {
        return (
            <div className="table-state">

                <LoaderCircle
                    size={35}
                    className="spinner state-icon"
                />

                <h3>Loading transmissions...</h3>

                <p>Fetching your email records.</p>

            </div>
        );
    }

    if (error) {
        return (
            <div className="table-state">

                <CircleAlert
                    size={35}
                    className="state-error-icon"
                />

                <h3>Unable to load emails</h3>

                <p>{error}</p>

                <Button
                    variant="secondary"
                    onClick={onRefresh}
                >
                    <RefreshCw size={16} />
                    Try Again
                </Button>

            </div>
        );
    }

    if (emails.length === 0) {
        return (
            <div className="table-state">

                <div className="empty-orbit">
                    <Inbox size={40} />
                </div>

                <h3>No emails in this orbit</h3>

                <p>
                    Your matching email records
                    will appear here.
                </p>

            </div>
        );
    }

    return (
        <div className="email-table-wrapper">

            <table className="email-table">

                <thead>
                    <tr>
                        <th>Email Details</th>
                        <th>Scheduled Time</th>
                        <th>Delivered Time</th>
                        <th>Status</th>
                        <th>Delay</th>
                        <th>Preview</th>
                    </tr>
                </thead>

                <tbody>

                    {emails.map((email) => (

                        <tr key={email.id}>

                            <td>
                                <div className="email-details">

                                    <div className="email-avatar">
                                        <Mail size={19} />
                                    </div>

                                    <div className="email-text">

                                        <h4 title={email.subject}>
                                            {email.subject}
                                        </h4>

                                        <p title={email.recipient}>
                                            {email.recipient}
                                        </p>

                                    </div>

                                </div>
                            </td>

                            <td>
                                <span className="table-date">
                                    {formatDate(email.scheduled_at)}
                                </span>
                            </td>

                            <td>
                                <span className="table-date">
                                    {formatDate(email.sent_at)}
                                </span>
                            </td>

                            <td>

                                {getStatus(email.status)}

                                {email.status === "failed" &&
                                    email.error_message && (

                                    <p className="table-error-message">
                                        {email.error_message}
                                    </p>

                                )}

                            </td>

                            <td>
                                <span className="delivery-delay">
                                    {getDeliveryDelay(email)}
                                </span>
                            </td>

                            <td>

                                {email.status === "sent" &&
                                email.preview_url &&
                                email.preview_url.startsWith(
                                    "https://ethereal.email/"
                                ) ? (

                                    <a
                                        href={email.preview_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="preview-link"
                                    >
                                        View
                                        <ExternalLink size={14} />
                                    </a>

                                ) : (

                                    <span className="no-preview">
                                        —
                                    </span>

                                )}

                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

        </div>
    );
};

export default EmailTable;
