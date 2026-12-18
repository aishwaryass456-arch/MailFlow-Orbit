
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
    X,
    Send,
    Clock,
    Mail,
    CalendarDays,
    Info
} from "lucide-react";

import axios from "axios";
import toast from "react-hot-toast";

import Button from "./Button";
import Input from "./Input";
import api from "../services/api";

import type {
    ScheduleEmailRequest,
    ScheduleEmailResponse
} from "../types";

interface ComposeEmailProps {
    onClose: () => void;
    onScheduled: () => void;
}

const ComposeEmail = ({
    onClose,
    onScheduled
}: ComposeEmailProps) => {

    const [recipient, setRecipient] = useState("");
    const [subject, setSubject] = useState("");
    const [body, setBody] = useState("");
    const [scheduledAt, setScheduledAt] = useState("");
    const [loading, setLoading] = useState(false);

    const formatLocalDate = (date: Date) => {
        const local = new Date(
            date.getTime() -
            date.getTimezoneOffset() * 60000
        );

        return local.toISOString().slice(0, 16);
    };

    const quickSchedule = (minutes: number) => {
        const date = new Date(
            Date.now() + minutes * 60000
        );

        date.setSeconds(0, 0);

        setScheduledAt(formatLocalDate(date));
    };

    useEffect(() => {
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape" && !loading) {
                onClose();
            }
        };

        window.addEventListener("keydown", handleEscape);

        return () => {
            window.removeEventListener(
                "keydown",
                handleEscape
            );
        };
    }, [onClose, loading]);

    const handleSubmit = async (
        e: FormEvent<HTMLFormElement>
    ) => {

        e.preventDefault();

        const date = new Date(scheduledAt);

        if (
            isNaN(date.getTime()) ||
            date.getTime() <= Date.now()
        ) {
            toast.error("Select a valid future time");
            return;
        }

        if (!subject.trim() || !body.trim()) {
            toast.error("Enter a subject and message");
            return;
        }

        const emailData: ScheduleEmailRequest = {
            recipient: recipient.trim(),
            subject: subject.trim(),
            body,
            scheduledAt: date.toISOString()
        };

        setLoading(true);

        try {

            await api.post<ScheduleEmailResponse>(
                "/emails",
                emailData
            );

            toast.success(
                "Email scheduled successfully!"
            );

            onScheduled();
            onClose();

        } catch (error) {

            if (axios.isAxiosError(error)) {

                if (
                    error.response?.status === 503 &&
                    error.response?.data?.emailId
                ) {
                    toast.error(
                        "Email saved, but queue scheduling is pending."
                    );

                    onScheduled();
                    onClose();
                    return;
                }

                toast.error(
                    error.response?.data?.message ||
                    "Failed to schedule email"
                );

            } else {
                toast.error("Something went wrong");
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="compose-overlay"
            onClick={() => !loading && onClose()}
        >

            <section
                className="compose-panel"
                role="dialog"
                aria-modal="true"
                aria-labelledby="compose-title"
                onClick={(e) => e.stopPropagation()}
            >

                <div className="compose-header">

                    <div className="compose-heading">

                        <div className="compose-icon">
                            <Mail size={25} />
                        </div>

                        <div>
                            <h2 id="compose-title">
                                New transmission
                            </h2>

                            <p>
                                Schedule your next email.
                            </p>
                        </div>

                    </div>

                    <button
                        type="button"
                        className="close-button"
                        aria-label="Close composer"
                        disabled={loading}
                        onClick={onClose}
                    >
                        <X size={22} />
                    </button>

                </div>

                <form
                    className="compose-form"
                    onSubmit={handleSubmit}
                >

                    <Input
                        label="Recipient"
                        type="email"
                        placeholder="recipient@example.com"
                        value={recipient}
                        onChange={(e) =>
                            setRecipient(e.target.value)
                        }
                        autoFocus
                        required
                    />

                    <Input
                        label="Subject"
                        placeholder="Enter email subject"
                        value={subject}
                        onChange={(e) =>
                            setSubject(e.target.value)
                        }
                        required
                    />

                    <div className="input-group">

                        <label className="input-label">
                            Message

                            <textarea
                                className="form-input compose-textarea"
                                placeholder="Write your message here..."
                                value={body}
                                onChange={(e) =>
                                    setBody(e.target.value)
                                }
                                rows={7}
                                required
                            />

                        </label>

                        <div className="character-count">
                            {body.length} characters
                        </div>

                    </div>

                    <div className="schedule-section">

                        <div className="schedule-heading">
                            <CalendarDays size={20} />
                            <h3>Delivery time</h3>
                        </div>

                        <Input
                            label="Schedule date and time"
                            type="datetime-local"
                            value={scheduledAt}
                            min={formatLocalDate(new Date())}
                            onChange={(e) =>
                                setScheduledAt(e.target.value)
                            }
                            required
                        />

                        <p className="quick-label">
                            QUICK SCHEDULE
                        </p>

                        <div className="quick-options">

                            <button
                                type="button"
                                onClick={() => quickSchedule(5)}
                            >
                                <Clock size={15} />
                                5 min
                            </button>

                            <button
                                type="button"
                                onClick={() => quickSchedule(30)}
                            >
                                30 min
                            </button>

                            <button
                                type="button"
                                onClick={() => quickSchedule(60)}
                            >
                                1 hour
                            </button>

                            <button
                                type="button"
                                onClick={() => quickSchedule(1440)}
                            >
                                24 hours
                            </button>

                        </div>

                        <div className="schedule-info">
                            <Info size={18} />

                            <p>
                                Your email will be queued for
                                background delivery at the
                                selected time, even if you
                                close this browser.
                            </p>
                        </div>

                    </div>

                    <div className="compose-actions">

                        <Button
                            variant="secondary"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            loading={loading}
                        >
                            <Send size={18} />
                            Schedule Email
                        </Button>

                    </div>

                </form>

            </section>

        </div>
    );
};

export default ComposeEmail;
