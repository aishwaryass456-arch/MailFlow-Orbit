
import profilePhoto from "../assets/profile.jpeg";

import {
    useState,
    useEffect,
    useCallback
} from "react";

import {
    Orbit,
    Plus,
    LayoutDashboard,
    Clock,
    Send,
    CircleAlert,
    LogOut,
    Mail,
    Search,
    RefreshCw,
    CalendarDays,
    Database,
    Layers,
    Cpu,
    ChevronRight,
    CheckCircle2,
    Menu,
    X,
    ChevronLeft
} from "lucide-react";

import axios from "axios";
import toast from "react-hot-toast";

import Button from "../components/Button";
import ComposeEmail from "../components/ComposeEmail";
import EmailTable from "../components/EmailTable";

import api from "../services/api";

import type {
    User,
    Email,
    EmailResponse
} from "../types";

interface DashboardProps {
    user: User;
    onLogout: () => void;
}

type Page =
    | "overview"
    | "scheduled"
    | "sent"
    | "failed"
    | "calendar";

const Dashboard = ({
    user,
    onLogout
}: DashboardProps) => {

    const [page, setPage] = useState<Page>("overview");
    const [emails, setEmails] = useState<Email[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [composeOpen, setComposeOpen] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [now, setNow] = useState(Date.now());
    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const [weekOffset, setWeekOffset] = useState(0);

    /* FETCH EMAILS */

    const fetchEmails = useCallback(
        async (showLoading = false) => {

            if (showLoading) {
                setLoading(true);
            }

            try {

                const response =
                    await api.get<EmailResponse>("/emails");

                setEmails(response.data.emails);
                setError("");

            } catch (error) {

                if (
                    axios.isAxiosError(error) &&
                    error.response?.status === 401
                ) {

                    toast.error(
                        "Session expired. Please sign in."
                    );

                    onLogout();
                    return;
                }

                setError(
                    "Unable to connect to the email service."
                );

            } finally {
                setLoading(false);
            }

        }, [onLogout]
    );

    /* AUTOMATIC REFRESH */

    useEffect(() => {

        void fetchEmails(true);

        const interval = window.setInterval(
            () => void fetchEmails(),
            5000
        );

        return () => window.clearInterval(interval);

    }, [fetchEmails]);

    /* LIVE COUNTDOWN */

    useEffect(() => {

        const interval = window.setInterval(
            () => setNow(Date.now()),
            1000
        );

        return () => window.clearInterval(interval);

    }, []);

    /* EMAIL STATISTICS */

    const scheduledEmails = emails.filter(
        email =>
            email.status === "scheduled" ||
            email.status === "processing"
    );

    const sentEmails = emails.filter(
        email => email.status === "sent"
    );

    const failedEmails = emails.filter(
        email => email.status === "failed"
    );

    const completedCount =
        sentEmails.length + failedEmails.length;

    const successRate =
        completedCount > 0
            ? Math.round(
                sentEmails.length / completedCount * 100
            )
            : null;

    /* NEXT SCHEDULED EMAIL */

    const nextEmail = [...scheduledEmails]
        .filter(email => email.status === "scheduled")
        .sort(
            (a, b) =>
                new Date(a.scheduled_at).getTime() -
                new Date(b.scheduled_at).getTime()
        )[0];

    const getCountdown = () => {

        if (!nextEmail) {
            return "--:--:--";
        }

        const difference = Math.max(
            0,
            new Date(nextEmail.scheduled_at).getTime() - now
        );

        const seconds = Math.ceil(difference / 1000);
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const remainingSeconds = seconds % 60;

        return [
            hours,
            minutes,
            remainingSeconds
        ].map(
            value => String(value).padStart(2, "0")
        ).join(":");

    };

    /* CALENDAR */

    const getDateKey = (date: Date) => {

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;

    };

    const todayKey = getDateKey(new Date(now));

    const calendarDays = Array.from(
        { length: 7 },
        (_, index) => {

            const date = new Date(now);

            date.setDate(
                date.getDate() + weekOffset * 7 + index
            );

            const key = getDateKey(date);

            const count = emails.filter(
                email =>
                    getDateKey(new Date(email.scheduled_at)) === key
            ).length;

            return {
                key,
                count,
                day: date.toLocaleDateString(
                    "en-IN",
                    { weekday: "short" }
                ),
                number: date.getDate(),
                month: date.toLocaleDateString(
                    "en-IN",
                    { month: "short" }
                )
            };

        }
    );

    /* FILTER EMAILS */

    let filteredEmails = emails;

    if (page === "scheduled") {
        filteredEmails = scheduledEmails;
    }

    if (page === "sent") {
        filteredEmails = sentEmails;
    }

    if (page === "failed") {
        filteredEmails = failedEmails;
    }

    if (selectedDate && page === "calendar") {

        filteredEmails = filteredEmails.filter(
            email =>
                getDateKey(new Date(email.scheduled_at)) === selectedDate
        );

    }

    const searchValue = search.trim().toLowerCase();

    filteredEmails = filteredEmails.filter(
        email =>
            email.subject.toLowerCase().includes(searchValue) ||
            email.recipient.toLowerCase().includes(searchValue)
    );

    /* NAVIGATION */

    const navigation = [
        {
            id: "overview",
            label: "Overview",
            icon: LayoutDashboard
        },
        {
            id: "scheduled",
            label: "Scheduled",
            icon: Clock
        },
        {
            id: "sent",
            label: "Sent Emails",
            icon: Send
        },
        {
            id: "failed",
            label: "Failed Emails",
            icon: CircleAlert
        },
        {
            id: "calendar",
            label: "Calendar",
            icon: CalendarDays
        }
    ] as const;

    const changePage = (value: Page) => {

        setPage(value);
        setSearch("");
        setSelectedDate(null);
        setSidebarOpen(false);

    };

    const titles: Record<Page, string> = {
        overview: "Transmission history",
        scheduled: "Scheduled emails",
        sent: "Sent emails",
        failed: "Failed emails",
        calendar: "Calendar transmissions"
    };

    /* STATISTICS CARDS */

    const statistics = [
        {
            label: "Total transmissions",
            value: emails.length,
            icon: Mail,
            color: "teal",
            description: "All email records"
        },
        {
            label: "In orbit",
            value: scheduledEmails.length,
            icon: Clock,
            color: "peach",
            description: "Awaiting delivery"
        },
        {
            label: "Delivered",
            value: sentEmails.length,
            icon: CheckCircle2,
            color: "green",
            description: "Accepted by SMTP"
        },
        {
            label: "Failed",
            value: failedEmails.length,
            icon: CircleAlert,
            color: "red",
            description: "Delivery unsuccessful"
        }
    ];

    return (

        <div className="orbit-dashboard">

            {/* MOBILE SIDEBAR OVERLAY */}

            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* SIDEBAR */}

            <aside
                className={`orbit-sidebar ${
                    sidebarOpen ? "sidebar-open" : ""
                }`}
            >

                <div className="sidebar-brand">

                    <Orbit size={32} />

                    <div>
                        <h2>
                            mailflow<span>.</span>
                        </h2>

                        <small>ORBIT WORKSPACE</small>
                    </div>

                    <button
                        className="mobile-close"
                        aria-label="Close menu"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <X size={22} />
                    </button>

                </div>

                <Button
                    className="sidebar-compose"
                    onClick={() => {
                        setComposeOpen(true);
                        setSidebarOpen(false);
                    }}
                >
                    <Plus size={20} />
                    Compose Email
                </Button>

                <p className="sidebar-label">WORKSPACE</p>

                <nav className="sidebar-navigation">

                    {navigation.map(item => {

                        const Icon = item.icon;

                        return (
                            <button
                                key={item.id}
                                className={`nav-item ${
                                    page === item.id ? "nav-active" : ""
                                }`}
                                onClick={() => changePage(item.id)}
                            >
                                <Icon size={19} />

                                <span>{item.label}</span>

                                {item.id === "scheduled" &&
                                    scheduledEmails.length > 0 && (
                                        <small className="nav-count">
                                            {scheduledEmails.length}
                                        </small>
                                    )}
                            </button>
                        );

                    })}

                </nav>

                <div className="sidebar-bottom">

                    <div className="engine-card">

                        <div className="engine-icon">
                            <Layers size={20} />
                        </div>

                        <h4>Orbit Engine</h4>

                        <p>
                            Redis + BullMQ
                            <br />
                            Background scheduling
                        </p>

                        <span>EMAIL INFRASTRUCTURE</span>

                    </div>

                    <button
                        className="logout-button"
                        onClick={onLogout}
                    >
                        <LogOut size={19} />
                        Sign Out
                    </button>

                </div>

            </aside>

            {/* MAIN CONTENT */}

            <main className="orbit-main">

                {/* DASHBOARD HEADER */}

                <header className="dashboard-header">

                    <div className="header-left">

                        <button
                            className="mobile-menu"
                            aria-label="Open menu"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Menu size={24} />
                        </button>

                        <div>
                            <p>
                                WORKSPACE / {page.toUpperCase()}
                            </p>

                            <h3>Email Command Center</h3>
                        </div>

                    </div>

                    <div className="header-right">

                        <button
                            className="header-refresh"
                            title="Refresh emails"
                            aria-label="Refresh emails"
                            onClick={() => void fetchEmails(true)}
                        >
                            <RefreshCw
                                size={19}
                                className={loading ? "spinner" : ""}
                            />
                        </button>

                        {/* PROFILE PHOTO */}

                        <div className="profile-avatar">

                            <img
                                src={profilePhoto}
                                alt="Aishwarya S S"
                                className="profile-photo"
                            />

                        </div>

                        {/* PROFILE NAME */}

                        <div className="profile-details">

                            <h4>Aishwarya S S</h4>

                            <p>{user.email}</p>

                        </div>

                    </div>

                </header>

                <div className="dashboard-content">

                    {/* WELCOME SECTION */}

                    <section className="dashboard-intro">

                        <div>

                            <div className="dashboard-eyebrow">
                                <Orbit size={15} />
                                PRECISION EMAIL SCHEDULING
                            </div>

                            <h1>
                                Welcome,
                                <span> Aishwarya!</span>
                            </h1>

                            <p>
                                Your emails, in orbit.
                                Plan ahead. Stay connected.
                                Deliver on time.
                            </p>

                        </div>

                        <Button
                            onClick={() => setComposeOpen(true)}
                        >
                            <Plus size={19} />
                            New Transmission
                        </Button>

                    </section>

                    {/* OVERVIEW SECTION */}

                    {page === "overview" && (

                        <>

                            <section className="next-delivery-card">

                                <div className="next-delivery-content">

                                    <div className="next-label">
                                        <Clock size={16} />
                                        NEXT DELIVERY
                                    </div>

                                    <h2 className="countdown">
                                        {getCountdown()}
                                    </h2>

                                    <p className="countdown-label">
                                        HOURS : MINUTES : SECONDS
                                    </p>

                                    <h3>
                                        {nextEmail
                                            ? nextEmail.subject
                                            : "No upcoming transmissions"}
                                    </h3>

                                    <p className="next-recipient">
                                        {nextEmail
                                            ? nextEmail.recipient
                                            : "Schedule an email to begin."}
                                    </p>

                                    <div className="next-status">
                                        <span />

                                        {error
                                            ? "Service unavailable"
                                            : loading
                                                ? "Loading emails"
                                                : nextEmail
                                                    ? "Awaiting delivery"
                                                    : scheduledEmails.length > 0
                                                        ? "Processing emails"
                                                        : "No pending emails"}
                                    </div>

                                </div>

                                <div className="dashboard-orbit-visual">

                                    <div className="orbit-ring ring-one">
                                        <span className="planet planet-one" />
                                    </div>

                                    <div className="orbit-ring ring-two">
                                        <span className="planet planet-two" />
                                    </div>

                                    <div className="orbit-ring ring-three">
                                        <span className="planet planet-three" />
                                    </div>

                                    <div className="orbit-center">
                                        <Send
                                            size={45}
                                            strokeWidth={1.4}
                                        />
                                    </div>

                                </div>

                            </section>

                            <section className="stats-grid">

                                {statistics.map(stat => {

                                    const Icon = stat.icon;

                                    return (

                                        <article
                                            className="stat-card"
                                            key={stat.label}
                                        >

                                            <div className="stat-top">
                                                <span>{stat.label}</span>

                                                <div className={`stat-icon ${stat.color}`}>
                                                    <Icon size={20} />
                                                </div>
                                            </div>

                                            <h2>
                                                {loading || error
                                                    ? "—"
                                                    : String(stat.value).padStart(2, "0")}
                                            </h2>

                                            <p>{stat.description}</p>

                                        </article>

                                    );

                                })}

                            </section>

                            <section className="pipeline-card">

                                <div className="section-heading">

                                    <div>
                                        <h2>Delivery pipeline</h2>

                                        <p>
                                            How MailFlow processes
                                            scheduled emails.
                                        </p>
                                    </div>

                                    <div className="success-rate">
                                        <span>DELIVERY SUCCESS RATE</span>

                                        <strong>
                                            {error || successRate === null
                                                ? "—"
                                                : `${successRate}%`}
                                        </strong>
                                    </div>

                                </div>

                                <div className="pipeline-flow">

                                    <div className="pipeline-step">
                                        <Database size={25} />
                                        <h4>MySQL</h4>
                                        <p>Persistent storage</p>
                                    </div>

                                    <ChevronRight
                                        className="pipeline-arrow"
                                        size={20}
                                    />

                                    <div className="pipeline-step">
                                        <Layers size={25} />
                                        <h4>Redis</h4>
                                        <p>Delayed queue</p>
                                    </div>

                                    <ChevronRight
                                        className="pipeline-arrow"
                                        size={20}
                                    />

                                    <div className="pipeline-step">
                                        <Cpu size={25} />
                                        <h4>BullMQ</h4>
                                        <p>Background worker</p>
                                    </div>

                                    <ChevronRight
                                        className="pipeline-arrow"
                                        size={20}
                                    />

                                    <div className="pipeline-step">
                                        <Send size={25} />
                                        <h4>SMTP</h4>
                                        <p>Email delivery</p>
                                    </div>

                                </div>

                            </section>

                        </>

                    )}

                    {/* CALENDAR */}

                    {(page === "overview" || page === "calendar") && (

                        <section className="calendar-card">

                            <div className="section-heading">

                                <div>
                                    <h2>Delivery schedule</h2>

                                    <p>
                                        Explore transmissions
                                        by scheduled date.
                                    </p>
                                </div>

                                <div className="calendar-controls">

                                    <button
                                        aria-label="Previous week"
                                        onClick={() =>
                                            setWeekOffset(value => value - 1)
                                        }
                                    >
                                        <ChevronLeft size={18} />
                                    </button>

                                    <button
                                        onClick={() => {
                                            setWeekOffset(0);
                                            setSelectedDate(null);
                                        }}
                                    >
                                        Today
                                    </button>

                                    <button
                                        aria-label="Next week"
                                        onClick={() =>
                                            setWeekOffset(value => value + 1)
                                        }
                                    >
                                        <ChevronRight size={18} />
                                    </button>

                                </div>

                            </div>

                            <div className="calendar-grid">

                                {calendarDays.map(day => (

                                    <button
                                        key={day.key}
                                        className={`calendar-day ${
                                            day.key === todayKey
                                                ? "calendar-today"
                                                : ""
                                        } ${
                                            day.key === selectedDate
                                                ? "calendar-selected"
                                                : ""
                                        }`}
                                        onClick={() => {
                                            setPage("calendar");
                                            setSelectedDate(day.key);
                                            setSearch("");
                                        }}
                                    >

                                        <span>{day.day}</span>
                                        <strong>{day.number}</strong>
                                        <small>{day.month}</small>

                                        <div className="calendar-count">
                                            {day.count > 0
                                                ? `${day.count} email${day.count === 1 ? "" : "s"}`
                                                : "—"}
                                        </div>

                                    </button>

                                ))}

                            </div>

                        </section>

                    )}

                    {/* TRANSMISSION TABLE */}

                    <section className="transmission-card">

                        <div className="section-heading">

                            <div>
                                <h2>{titles[page]}</h2>

                                <p>
                                    {filteredEmails.length}
                                    {" "}matching transmissions
                                </p>
                            </div>

                            <Button
                                variant="secondary"
                                onClick={() => void fetchEmails(true)}
                            >
                                <RefreshCw size={16} />
                                Refresh
                            </Button>

                        </div>

                        <div className="table-toolbar">

                            <div className="table-tabs">

                                {[
                                    { id: "overview", label: "All" },
                                    { id: "scheduled", label: "Scheduled" },
                                    { id: "sent", label: "Sent" },
                                    { id: "failed", label: "Failed" }
                                ].map(tab => (

                                    <button
                                        key={tab.id}
                                        className={
                                            page === tab.id
                                                ? "tab-active"
                                                : ""
                                        }
                                        onClick={() =>
                                            changePage(tab.id as Page)
                                        }
                                    >
                                        {tab.label}
                                    </button>

                                ))}

                            </div>

                            <div className="table-search">

                                <Search size={18} />

                                <input
                                    type="search"
                                    placeholder="Search emails..."
                                    aria-label="Search emails"
                                    value={search}
                                    onChange={event =>
                                        setSearch(event.target.value)
                                    }
                                />

                            </div>

                        </div>

                        {page === "calendar" && selectedDate && (

                            <div className="selected-date">

                                <CalendarDays size={16} />

                                {selectedDate}

                                <button
                                    aria-label="Clear date filter"
                                    onClick={() => setSelectedDate(null)}
                                >
                                    <X size={15} />
                                </button>

                            </div>

                        )}

                        <EmailTable
                            emails={filteredEmails}
                            loading={loading}
                            error={error}
                            onRefresh={() => void fetchEmails(true)}
                        />

                    </section>

                    {/* FOOTER */}

                    <footer className="dashboard-footer">

                        <span>
                            <Orbit size={16} />
                            MAILFLOW ORBIT
                        </span>

                        <span className="developer-credit">
                            Workspace by Aishwarya S S
                        </span>

                        <span>
                            React · TypeScript · Redis · BullMQ
                        </span>

                    </footer>

                </div>

            </main>

            {/* COMPOSE EMAIL */}

            {composeOpen && (

                <ComposeEmail
                    onClose={() => setComposeOpen(false)}
                    onScheduled={() => void fetchEmails()}
                />

            )}

        </div>

    );

};

export default Dashboard;
