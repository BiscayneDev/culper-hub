"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "culper_hub_unlocked";
const REQUIRED_PASSWORD = "spy";

export function CulperPasswordGate({ children }: { children: React.ReactNode }) {
    const [unlocked, setUnlocked] = useState<boolean | null>(null);
    const [password, setPassword] = useState("");
    const [error, setError] = useState(false);

    useEffect(() => {
        try {
            const saved = window.localStorage.getItem(STORAGE_KEY);
            setUnlocked(saved === "1");
        } catch {
            setUnlocked(false);
        }
    }, []);

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (password.trim() === REQUIRED_PASSWORD) {
            try {
                window.localStorage.setItem(STORAGE_KEY, "1");
            } catch {
                // ignore storage errors
            }
            setError(false);
            setUnlocked(true);
        } else {
            setError(true);
        }
    }

    // Avoid flashing the gate before localStorage is checked
    if (unlocked === null) {
        return <div className="min-h-screen" style={{ backgroundColor: "#f7f4ee" }} />;
    }

    if (unlocked) {
        return <>{children}</>;
    }

    return (
        <div
            className="min-h-screen flex items-center justify-center px-6 py-12"
            style={{ backgroundColor: "#f7f4ee", color: "#1f1b16" }}
        >
            <div
                className="w-full max-w-md rounded-2xl border p-8 shadow-sm"
                style={{
                    backgroundColor: "#fdfbf7",
                    borderColor: "rgba(31,27,22,0.12)",
                }}
            >
                <div className="flex items-center justify-between mb-8">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src="/brand/culper-legal-horizontal-black.png"
                        alt="Culper Legal"
                        className="h-10 w-auto block"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src="/brand/culper-quill-black.png"
                        alt=""
                        className="h-6 w-auto block opacity-75"
                    />
                </div>

                <div className="space-y-2 mb-6">
                    <p
                        className="text-xs uppercase tracking-wider"
                        style={{ color: "#6f6657" }}
                    >
                        Operational Hub
                    </p>
                    <h1 className="text-3xl font-normal tracking-tight font-serif">
                        Cleared personnel only
                    </h1>
                    <p className="text-sm" style={{ color: "#5e554a" }}>
                        Enter the access passphrase to open the Culper Clearance Desk.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label
                            htmlFor="culper-passphrase"
                            className="block text-xs font-medium mb-1.5"
                            style={{ color: "#5e554a" }}
                        >
                            Passphrase
                        </label>
                        <input
                            id="culper-passphrase"
                            type="password"
                            autoFocus
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                if (error) setError(false);
                            }}
                            placeholder="Enter passphrase"
                            className="w-full h-11 px-3.5 rounded-lg border text-sm outline-none transition-colors"
                            style={{
                                backgroundColor: "#f7f4ee",
                                borderColor: error
                                    ? "#b91c1c"
                                    : "rgba(31,27,22,0.18)",
                                color: "#1f1b16",
                            }}
                        />
                        {error && (
                            <p className="text-xs mt-1.5" style={{ color: "#b91c1c" }}>
                                Incorrect passphrase. Try again.
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="w-full h-11 rounded-lg text-sm font-medium transition-opacity hover:opacity-90 cursor-pointer"
                        style={{
                            backgroundColor: "#161513",
                            color: "#efe9de",
                        }}
                    >
                        Enter Culper Hub
                    </button>
                </form>
            </div>
        </div>
    );
}
