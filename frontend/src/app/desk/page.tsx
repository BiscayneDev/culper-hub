"use client";

import { useState } from "react";
import Link from "next/link";

interface Message {
    id: string;
    role: "assistant" | "user";
    title?: string;
    content: string;
    framework?: string;
    timestamp: string;
}

const DOSSIERS = [
    { id: "CLR-2026-041", codename: "Project Kestrel", tier: "Tier I · Spot Trading", stack: "Privy, Turnkey, Jupiter" },
    { id: "CLR-2026-042", codename: "Vanguard Perps", tier: "Tier II · Perps & Derivatives", stack: "Privy, Hyperliquid" },
    { id: "CLR-2026-043", codename: "Oracle Markets", tier: "Tier III · Prediction Markets", stack: "Turnkey, Polymarket" },
    { id: "CLR-2026-044", codename: "Relay Agent", tier: "Next · Agentic Business", stack: "Privy, PayBox, Coinbase CDP" },
];

const QUICK_PROMPTS = [
    "Generate Tier I Spot Trading Starter Memo",
    "Audit geofence & sanctioned country blocklist",
    "Check Tier II perps escalation triggers",
    "Summarize pre-reviewed provider module coverage",
];

function buildAssistantReply(prompt: string, dossier: typeof DOSSIERS[number]): Message {
    const lower = prompt.toLowerCase();
    const now = "Just now";

    if (lower.includes("memo") || lower.includes("tier i") || lower.includes("spot")) {
        return {
            id: `msg-${Date.now()}`,
            role: "assistant",
            title: `Starter Memo — ${dossier.codename} (${dossier.id})`,
            framework: "Framework K-1182 · Non-Custodial Spot",
            timestamp: now,
            content:
                `1. Executive Summary\n` +
                `${dossier.codename} (${dossier.tier}) operates non-custodially via ${dossier.stack}. User funds move directly wallet-to-wallet without platform custody or omnibus pooling.\n\n` +
                `2. Key Findings Verified Against Source\n` +
                `• Custody: Zero private-key possession; signing delegated to pre-reviewed embedded wallet SDK.\n` +
                `• Routing: Atomic on-chain swap execution with no discretionary order-matching.\n` +
                `• Geofence: Baseline OFAC + sanctioned jurisdiction blocklist active at edge.\n\n` +
                `3. Attorney Review Status\n` +
                `Ready for Ring attaché review and signature. No source code retained — attestation hashes attached.`,
        };
    }

    if (lower.includes("geofence") || lower.includes("blocklist") || lower.includes("sanction")) {
        return {
            id: `msg-${Date.now()}`,
            role: "assistant",
            title: `Geofence & Blocklist Matrix — ${dossier.codename}`,
            framework: "OFAC / EU / UK Sanctions Baseline",
            timestamp: now,
            content:
                `Recommended geofence policy for ${dossier.codename} (${dossier.tier}):\n\n` +
                `• Hard Block (14 jurisdictions): Comprehensive OFAC/UN sanctioned territories + restricted derivatives venues.\n` +
                `• Clear with Standard Disclosures (42 jurisdictions): Non-custodial interface access permitted.\n` +
                `• Implementation: Edge IP + RPC header enforcement with daily sanctions list sync.`,
        };
    }

    if (lower.includes("perp") || lower.includes("escalat") || lower.includes("tier ii")) {
        return {
            id: `msg-${Date.now()}`,
            role: "assistant",
            title: `Escalation Check — ${dossier.codename}`,
            framework: "Derivatives & Leverage Review Gate",
            timestamp: now,
            content:
                `Reconnaissance scan flagged derivatives / leverage routing for ${dossier.codename}:\n\n` +
                `• Trigger: Perpetual futures / margin execution path detected.\n` +
                `• Required Action: Escalate to licensed Ring attaché before final opinion drafting.\n` +
                `• Scope Impact: Requires expanded Tier II country blocklist (US, UK retail, and restricted EU venues).`,
        };
    }

    return {
        id: `msg-${Date.now()}`,
        role: "assistant",
        title: `Analysis — ${dossier.codename} (${dossier.id})`,
        framework: "Culper Knowledge Base · Verified Modules",
        timestamp: now,
        content:
            `Reviewed "${prompt}" against ${dossier.codename} (${dossier.tier}, stack: ${dossier.stack}):\n\n` +
            `• Pre-reviewed infrastructure modules cover wallet custody and swap routing, reducing attorney review time.\n` +
            `• All findings are tied to file hashes only (zero source retention).\n` +
            `• Next step: Advance dossier to Ring attaché for final sign-off and country matrix issuance.`,
    };
}

export default function CulperDeskPage() {
    const [selectedId, setSelectedId] = useState(DOSSIERS[0].id);
    const [input, setInput] = useState("");
    const [messages, setMessages] = useState<Message[]>([
        {
            id: "welcome",
            role: "assistant",
            title: "Culper Legal Assistant",
            framework: "Findings & Hashes Only · Zero Source Retention",
            timestamp: "Ready",
            content:
                "Select a client dossier on the left or run a quick action below to assemble a starter memo, audit geofence coverage, or check escalation triggers before Ring attorney review.",
        },
    ]);

    const activeDossier = DOSSIERS.find((d) => d.id === selectedId) ?? DOSSIERS[0];

    function sendPrompt(text: string) {
        const trimmed = text.trim();
        if (!trimmed) return;
        const userMsg: Message = {
            id: `u-${Date.now()}`,
            role: "user",
            content: trimmed,
            timestamp: "Just now",
        };
        const reply = buildAssistantReply(trimmed, activeDossier);
        setMessages((prev) => [...prev, userMsg, reply]);
        setInput("");
    }

    return (
        <div
            className="min-h-screen flex flex-col"
            style={{ backgroundColor: "#f7f4ee", color: "#1f1b16" }}
        >
            {/* Top Navigation Bar */}
            <header
                className="sticky top-0 z-20 border-b backdrop-blur-md"
                style={{
                    backgroundColor: "rgba(247, 244, 238, 0.92)",
                    borderColor: "rgba(31, 27, 22, 0.1)",
                }}
            >
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Link href="/clearance" className="flex items-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src="/brand/culper-legal-horizontal-black.png"
                                alt="Culper Legal"
                                className="h-11 w-auto block"
                            />
                        </Link>
                        <span
                            className="text-xs px-2 py-0.5 rounded-md font-medium"
                            style={{
                                backgroundColor: "rgba(31, 27, 22, 0.06)",
                                color: "#5e554a",
                            }}
                        >
                            Legal Assistant
                        </span>
                    </div>

                    <nav className="hidden md:flex items-center gap-6 text-sm" style={{ color: "#5e554a" }}>
                        <Link href="/clearance" className="hover:text-[#1f1b16] transition-colors">
                            Clearance Pipeline
                        </Link>
                        <Link href="/desk" className="font-medium text-[#1f1b16]">
                            Assistant
                        </Link>
                        <Link href="/matters" className="hover:text-[#1f1b16] transition-colors">
                            Projects
                        </Link>
                        <Link href="/matrix" className="hover:text-[#1f1b16] transition-colors">
                            Tabular Reviews
                        </Link>
                        <Link href="/opinions" className="hover:text-[#1f1b16] transition-colors">
                            Opinions
                        </Link>
                    </nav>

                    <div className="flex items-center gap-3">
                        <a
                            href="https://culper-legal.vercel.app"
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm px-3.5 py-1.5 rounded-lg font-medium transition-opacity hover:opacity-90"
                            style={{
                                backgroundColor: "#161513",
                                color: "#efe9de",
                            }}
                        >
                            Landing Page ↗
                        </a>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl w-full mx-auto px-6 py-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left: Active Dossiers */}
                <aside
                    className="lg:col-span-4 rounded-2xl border overflow-hidden flex flex-col self-start"
                    style={{
                        backgroundColor: "#fdfbf7",
                        borderColor: "rgba(31,27,22,0.1)",
                    }}
                >
                    <div
                        className="px-5 py-3.5 border-b flex items-center justify-between"
                        style={{
                            backgroundColor: "#efe9df",
                            borderColor: "rgba(31,27,22,0.1)",
                        }}
                    >
                        <span className="inline-flex items-center gap-2 text-sm font-medium">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/brand/culper-quill-black.png" alt="" className="h-4 w-auto block opacity-80" />
                            <span>Active Dossiers</span>
                        </span>
                        <span className="text-xs" style={{ color: "#6f6657" }}>
                            {DOSSIERS.length} matters
                        </span>
                    </div>
                    <div className="divide-y" style={{ borderColor: "rgba(31,27,22,0.08)" }}>
                        {DOSSIERS.map((d) => {
                            const active = d.id === activeDossier.id;
                            return (
                                <button
                                    key={d.id}
                                    type="button"
                                    onClick={() => setSelectedId(d.id)}
                                    className="w-full text-left px-5 py-3.5 transition-colors cursor-pointer"
                                    style={{
                                        backgroundColor: active ? "rgba(47,93,168,0.07)" : "transparent",
                                    }}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-sm font-medium">{d.codename}</span>
                                        <span className="text-xs font-mono" style={{ color: "#6f6657" }}>
                                            {d.id}
                                        </span>
                                    </div>
                                    <div className="text-xs mt-1" style={{ color: "#5e554a" }}>
                                        {d.tier}
                                    </div>
                                    <div className="text-xs mt-0.5" style={{ color: "#6f6657" }}>
                                        {d.stack}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </aside>

                {/* Right: Assistant Workspace */}
                <section
                    className="lg:col-span-8 rounded-2xl border overflow-hidden flex flex-col"
                    style={{
                        backgroundColor: "#fdfbf7",
                        borderColor: "rgba(31,27,22,0.1)",
                        minHeight: "560px",
                    }}
                >
                    <div
                        className="px-6 py-3.5 border-b flex items-center justify-between"
                        style={{
                            backgroundColor: "#efe9df",
                            borderColor: "rgba(31,27,22,0.1)",
                        }}
                    >
                        <span className="inline-flex items-center gap-2 text-sm font-medium">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/brand/culper-quill-black.png" alt="" className="h-4 w-auto block opacity-80" />
                            <span>Dossier Assistant · {activeDossier.codename}</span>
                        </span>
                        <span className="text-xs" style={{ color: "#6f6657" }}>
                            {activeDossier.tier}
                        </span>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 p-6 space-y-4 overflow-y-auto">
                        {messages.map((m) => (
                            <div
                                key={m.id}
                                className={`rounded-xl p-4 border ${
                                    m.role === "user" ? "ml-auto max-w-xl" : "max-w-2xl"
                                }`}
                                style={{
                                    backgroundColor: m.role === "user" ? "#161513" : "#f7f4ee",
                                    color: m.role === "user" ? "#efe9de" : "#1f1b16",
                                    borderColor:
                                        m.role === "user"
                                            ? "#161513"
                                            : "rgba(31,27,22,0.1)",
                                }}
                            >
                                {m.title && (
                                    <div className="flex items-center justify-between gap-2 mb-2">
                                        <span className="text-sm font-medium">{m.title}</span>
                                        {m.framework && (
                                            <span
                                                className="text-xs px-2 py-0.5 rounded"
                                                style={{
                                                    backgroundColor: "rgba(31,27,22,0.06)",
                                                    color: "#5e554a",
                                                }}
                                            >
                                                {m.framework}
                                            </span>
                                        )}
                                    </div>
                                )}
                                <p className="text-sm whitespace-pre-line leading-relaxed">
                                    {m.content}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* Quick Prompts + Composer */}
                    <div
                        className="p-4 border-t space-y-3"
                        style={{
                            backgroundColor: "#f7f4ee",
                            borderColor: "rgba(31,27,22,0.1)",
                        }}
                    >
                        <div className="flex flex-wrap gap-2">
                            {QUICK_PROMPTS.map((q) => (
                                <button
                                    key={q}
                                    type="button"
                                    onClick={() => sendPrompt(q)}
                                    className="text-xs px-3 py-1.5 rounded-lg border transition-colors hover:bg-black/5 cursor-pointer"
                                    style={{
                                        backgroundColor: "#fdfbf7",
                                        borderColor: "rgba(31,27,22,0.12)",
                                        color: "#1f1b16",
                                    }}
                                >
                                    {q}
                                </button>
                            ))}
                        </div>
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                sendPrompt(input);
                            }}
                            className="flex gap-2"
                        >
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={`Ask Culper about ${activeDossier.codename}…`}
                                className="flex-1 h-11 px-3.5 rounded-lg border text-sm outline-none"
                                style={{
                                    backgroundColor: "#fdfbf7",
                                    borderColor: "rgba(31,27,22,0.18)",
                                    color: "#1f1b16",
                                }}
                            />
                            <button
                                type="submit"
                                className="h-11 px-5 rounded-lg text-sm font-medium transition-opacity hover:opacity-90 cursor-pointer"
                                style={{
                                    backgroundColor: "#161513",
                                    color: "#efe9de",
                                }}
                            >
                                Run
                            </button>
                        </form>
                    </div>
                </section>
            </main>
        </div>
    );
}
