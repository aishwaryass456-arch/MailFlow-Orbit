import { useState, useCallback } from "react";
import { Toaster } from "react-hot-toast";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import type { User } from "./types";
import "./index.css";

function App() {

    const [user, setUser] = useState<User | null>(() => {
        try {
            const savedUser = localStorage.getItem("user");
            const token = localStorage.getItem("token");

            if (savedUser && token) {
                return JSON.parse(savedUser);
            }

            return null;

        } catch {
            return null;
        }
    });

    const handleLogout = useCallback(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
    }, []);

    return (
        <>
            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 4000,
                    style: {
                        background: "#172236",
                        color: "#f1f5f9",
                        border: "1px solid #29394d",
                        borderRadius: "12px"
                    }
                }}
            />

            {user ? (
                <Dashboard
                    user={user}
                    onLogout={handleLogout}
                />
            ) : (
                <Login onLogin={setUser} />
            )}
        </>
    );
}

export default App;