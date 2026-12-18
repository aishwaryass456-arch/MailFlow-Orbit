import { useState } from "react";
import type { FormEvent } from "react";
import {
    Mail,
    ArrowRight,
    Orbit,
    Clock,
    ShieldCheck,
    Zap,
    Eye,
    EyeOff
} from "lucide-react";

import axios from "axios";
import toast from "react-hot-toast";

import Button from "../components/Button";
import Input from "../components/Input";
import api from "../services/api";

import type { User, LoginResponse } from "../types";

interface LoginProps {
    onLogin: (user: User) => void;
}

const Login = ({ onLogin }: LoginProps) => {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [isRegister, setIsRegister] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (
        e: FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (isRegister) {

                await api.post("/auth/register", {
                    name,
                    email,
                    password
                });

                toast.success("Account created successfully");
                setIsRegister(false);
                setPassword("");

            } else {

                const response = await api.post<LoginResponse>(
                    "/auth/login",
                    { email, password }
                );

                localStorage.setItem(
                    "token",
                    response.data.token
                );

                localStorage.setItem(
                    "user",
                    JSON.stringify(response.data.user)
                );

                toast.success("Welcome to MailFlow Orbit");

                onLogin(response.data.user);
            }

        } catch (error) {

            if (axios.isAxiosError(error)) {
                toast.error(
                    error.response?.data?.message ||
                    "Unable to connect. Please try again."
                );
            } else {
                toast.error("Something went wrong");
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="orbit-login">

            {/* Left Branding Section */}

            <section className="orbit-brand-panel">

                <div className="orbit-brand">
                    <Orbit size={36} />
                    <span>mailflow<span className="brand-dot">.</span></span>
                </div>

                <div className="orbit-content">

                    <div className="orbit-tag">
                        <span className="orbit-dot"></span>
                        PRECISION EMAIL SCHEDULING
                    </div>

                    <div className="orbit-visual">

                        <div className="orbit-ring ring-one">
                            <span className="planet planet-one"></span>
                        </div>

                        <div className="orbit-ring ring-two">
                            <span className="planet planet-two"></span>
                        </div>

                        <div className="orbit-ring ring-three">
                            <span className="planet planet-three"></span>
                        </div>

                        <div className="orbit-center">
                            <Mail size={55} strokeWidth={1.4} />
                        </div>

                    </div>

                    <h1>
                        Your emails,
                        <br />
                        <span>in orbit.</span>
                    </h1>

                    <p className="orbit-description">
                        A smarter way to schedule, manage and
                        deliver your emails. Every message,
                        right on time.
                    </p>

                    <div className="orbit-features">

                        <div className="orbit-feature">
                            <Clock size={20} />
                            <span>Precise scheduling</span>
                        </div>

                        <div className="orbit-feature">
                            <ShieldCheck size={20} />
                            <span>Persistent queues</span>
                        </div>

                        <div className="orbit-feature">
                            <Zap size={20} />
                            <span>Background delivery</span>
                        </div>

                    </div>

                </div>

                <div className="orbit-footer">
                    <span>MAILFLOW ORBIT</span>
                    <span>Built for better timing.</span>
                </div>

            </section>

            {/* Right Login Section */}

            <section className="orbit-auth-panel">

                <div className="orbit-auth-card">

                    <div className="auth-icon">
                        <Mail size={28} />
                    </div>

                    <div className="auth-eyebrow">
                        YOUR EMAIL WORKSPACE
                    </div>

                    <h2>
                        {isRegister
                            ? "Create your account"
                            : "Welcome back."}
                    </h2>

                    <p className="auth-description">
                        {isRegister
                            ? "Start your journey with MailFlow Orbit."
                            : "Sign in to manage your email universe."}
                    </p>

                    <form onSubmit={handleSubmit}>

                        {isRegister && (
                            <Input
                                label="Full Name"
                                placeholder="Enter your name"
                                value={name}
                                onChange={(e) =>
                                    setName(e.target.value)
                                }
                                required
                            />
                        )}

                        <Input
                            label="Email Address"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            required
                        />

                        <div className="password-wrapper">

                            <Input
                                label="Password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                minLength={8}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                aria-label={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                            >
                                {showPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />}
                            </button>

                        </div>

                        <Button
                            type="submit"
                            loading={loading}
                            className="full-width"
                        >
                            {isRegister
                                ? "Create Account"
                                : "Enter Workspace"}

                            <ArrowRight size={18} />
                        </Button>

                    </form>

                    <div className="orbit-auth-divider">
                        <span></span>
                        <small>MAILFLOW</small>
                        <span></span>
                    </div>

                    <p className="auth-switch">

                        {isRegister
                            ? "Already have an account?"
                            : "New to MailFlow?"}

                        <button
                            type="button"
                            disabled={loading}
                            onClick={() =>
                                setIsRegister(!isRegister)
                            }
                        >
                            {isRegister
                                ? "Sign In"
                                : "Create an account"}
                        </button>

                    </p>

                </div>

                <div className="auth-bottom">
                    Plan ahead. Stay connected. Deliver on time.
                </div>

            </section>

        </div>
    );
};

export default Login;