"use client";

import React, { useState } from "react";
import Link from "next/link";

type Stage = "Briefing" | "Reconnaissance" | "Dossier" | "Clearance";

interface ClearanceMatter {
    id: string;
    codename: string;
    tier: "Tier I · Spot" | "Tier II · Perps" | "Tier III · Prediction" | "Next · Agentic";
    stage: Stage;
    stack: string[];
    targetPartner: string;
    attache: string;
    jurisdictionsClear: number;
    jurisdictionsBlocked: number;
    riskStatus: "Clear" | "Review" | "Flagged";
    updatedAt: string;
}

const INITIAL_MATTERS: ClearanceMatter[] = [
    {
        id: "CLP-2026-0142",
        codename: "Project Mesa",
        tier: "Tier I · Spot",
        stage: "Clearance",
        stack: ["Privy SDK 4.2", "0x Swap API", "MoonPay On-Ramp"],
        targetPartner: "MoonPay",
        attache: "E. Vance, Esq. (US/EU)",
        jurisdictionsClear: 142,
        jurisdictionsBlocked: 19,
        riskStatus: "Clear",
        updatedAt: "12m ago",
    },
    {
        id: "CLP-2026-0148",
        codename: "Project Arroyo",
        tier: "Tier II · Perps",
        stage: "Dossier",
        stack: ["Turnkey", "Hyperliquid", "Stripe On-Ramp"],
        targetPartner: "Stripe",
        attache: "M. Lindqvist (EU/UK)",
        jurisdictionsClear: 98,
        jurisdictionsBlocked: 63,
        riskStatus: "Review",
        updatedAt: "1h ago",
    },
    {
        id: "CLP-2026-0151",
        codename: "Project Talon",
        tier: "Tier III · Prediction",
        stage: "Reconnaissance",
        stack: ["Privy", "Polymarket CLOB", "Alchemy"],
        targetPartner: "Transak",
        attache: "Pending assignment",
        jurisdictionsClear: 64,
        jurisdictionsBlocked: 97,
        riskStatus: "Flagged",
        updatedAt: "3h ago",
    },
    {
        id: "CLP-2026-0154",
        codename: "Project Courier",
        tier: "Next · Agentic",
        stage: "Briefing",
        stack: ["PayBox x402", "Coinbase CDP", "Vercel AI SDK"],
        targetPartner: "MoonPay",
        attache: "Pending assignment",
        jurisdictionsClear: 0,
        jurisdictionsBlocked: 0,
        riskStatus: "Review",
        updatedAt: "Just now",
    },
];

const PROVIDER_MODULES = [
    { code: "W-4", name: "Privy Embedded Wallets", category: "Wallet", custody: "Non-custodial", reviewed: "Nov 2026" },
    { code: "W-7", name: "Turnkey Key Infra", category: "Wallet", custody: "Non-custodial", reviewed: "Nov 2026" },
    { code: "T-2", name: "0x Swap API v2", category: "Trading API", custody: "Atomic DEX", reviewed: "Oct 2026" },
    { code: "R-1", name: "MoonPay On-Ramp", category: "On-Ramp", custody: "Licensed Partner", reviewed: "Dec 2026" },
    { code: "R-3", name: "Stripe Crypto On-Ramp", category: "On-Ramp", custody: "Licensed Partner", reviewed: "Nov 2026" },
    { code: "A-1", name: "PayBox x402 Rail", category: "Agentic Payments", custody: "Scoped Session", reviewed: "Dec 2026" },
];

const STAGES: Stage[] = ["Briefing", "Reconnaissance", "Dossier", "Clearance"];

export default function CulperClearanceHubPage() {
    const [matters, setMatters] = useState<ClearanceMatter[]>(INITIAL_MATTERS);
    const [selectedId, setSelectedId] = useState<string>(INITIAL_MATTERS[0].id);

    const selected = matters.find((m) => m.id === selectedId) ?? matters[0];

    const advanceStage = (id: string) => {
        setMatters((prev) =>
            prev.map((m) => {
                if (m.id !== id) return m;
                const idx = STAGES.indexOf(m.stage);
                const next = STAGES[Math.min(idx + 1, STAGES.length - 1)];
                return {
                    ...m,
                    stage: next,
                    riskStatus: next === "Clearance" ? "Clear" : m.riskStatus,
                    updatedAt: "Just now",
                };
            }),
        );
    };

    return (
        <div
            className="min-h-screen"
            style={{ backgroundColor: "#f7f4ee", color: "#1f1b16" }}
        >
            {/* Top Operational Bar */}
            <header
                className="border-b px-8 py-4 flex items-center justify-between"
                style={{ borderColor: "rgba(31,27,22,0.1)", backgroundColor: "#fdfbf7" }}
            >
                <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src="/brand/culper-legal-horizontal-black.png"
                        alt="Culper Legal"
                        className="h-11 w-auto block"
                    />
                    <span
                        className="text-xs px-2 py-0.5 rounded-md font-medium"
                        style={{ backgroundColor: "#efe9df", color: "#5e554a" }}
                    >
                        Operational Hub
                    </span>
                </div>

                <nav className="flex items-center gap-6 text-sm" style={{ color: "#5e554a" }}>
                    <Link href="/clearance" className="font-medium text-[#1f1b16]">
                        Clearance Pipeline
                    </Link>
                    <Link href="/recon" className="hover:text-[#1f1b16] transition-colors">
                        GitHub Recon
                    </Link>
                    <Link href="/assistant" className="hover:text-[#1f1b16] transition-colors">
                        Assistant
                    </Link>
                    <Link href="/projects" className="hover:text-[#1f1b16] transition-colors">
                        Projects
                    </Link>
                    <Link href="/tabular-reviews" className="hover:text-[#1f1b16] transition-colors">
                        Tabular Reviews
                    </Link>
                    <Link href="/workflows" className="hover:text-[#1f1b16] transition-colors">
                        Workflows
                    </Link>
                </nav>
            </header>

            <main className="max-w-7xl mx-auto px-8 py-10 space-y-8">
                {/* Executive Header */}
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="inline-flex items-center gap-2 text-xs uppercase tracking-wider mb-1.5" style={{ color: "#6f6657" }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/brand/culper-quill-black.png" alt="" className="h-4 w-auto block" />
                            <span>Active Clearance Desk</span>
                        </p>
                        <h1 className="text-4xl font-normal tracking-tight font-serif">
                            Cleared for the frontier
                        </h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link
                            href="/recon"
                            className="px-4 py-2 rounded-lg text-sm font-medium border transition-colors"
                            style={{
                                borderColor: "rgba(31,27,22,0.14)",
                                backgroundColor: "#fdfbf7",
                                color: "#1f1b16",
                            }}
                        >
                            Analyze GitHub Repo
                        </Link>
                        <Link
                            href="/assistant"
                            className="px-4 py-2 rounded-lg text-sm font-medium border transition-colors"
                            style={{
                                borderColor: "rgba(31,27,22,0.14)",
                                backgroundColor: "#fdfbf7",
                                color: "#1f1b16",
                            }}
                        >
                            Open Legal Assistant
                        </Link>
                        <Link
                            href="/workflows"
                            className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors"
                            style={{ backgroundColor: "#1f1b16" }}
                        >
                            Run Opinion Workflow
                        </Link>
                    </div>
                </div>

                {/* 4-Stage Pipeline Summary */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {STAGES.map((stage, i) => {
                        const count = matters.filter((m) => m.stage === stage).length;
                        return (
                            <div
                                key={stage}
                                className="rounded-2xl border p-5"
                                style={{
                                    backgroundColor: "#fdfbf7",
                                    borderColor: "rgba(31,27,22,0.1)",
                                }}
                            >
                                <div className="flex items-center justify-between text-xs mb-2" style={{ color: "#6f6657" }}>
                                    <span>Step {i + 1} · {stage}</span>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src="/brand/culper-quill-black.png" alt="" className="h-4 w-auto block opacity-75" />
                                </div>
                                <div className="text-3xl font-normal font-serif">{count}</div>
                                <div className="text-xs mt-1" style={{ color: "#5e554a" }}>
                                    {count === 1 ? "active dossier" : "active dossiers"}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Main Split: Active Dossiers + Selected Dossier Inspector */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left: Dossier Queue */}
                    <section
                        className="lg:col-span-7 rounded-2xl border overflow-hidden"
                        style={{
                            backgroundColor: "#fdfbf7",
                            borderColor: "rgba(31,27,22,0.1)",
                        }}
                    >
                        <div
                            className="px-6 py-4 border-b flex items-center justify-between"
                            style={{
                                backgroundColor: "#efe9df",
                                borderColor: "rgba(31,27,22,0.1)",
                            }}
                        >
                            <span className="inline-flex items-center gap-2 text-sm font-medium">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src="/brand/culper-quill-black.png" alt="" className="h-4 w-auto block opacity-80" />
                                <span>Client Dossiers</span>
                            </span>
                            <span className="text-xs" style={{ color: "#6f6657" }}>
                                Findings &amp; hashes only · Zero source retention
                            </span>
                        </div>
                        <div className="divide-y" style={{ borderColor: "rgba(31,27,22,0.08)" }}>
                            {matters.map((matter) => {
                                const isSelected = matter.id === selected.id;
                                const statusColor =
                                    matter.riskStatus === "Clear"
                                        ? "#15803d"
                                        : matter.riskStatus === "Review"
                                          ? "#b45309"
                                          : "#b91c1c";
                                return (
                                    <button
                                        key={matter.id}
                                        type="button"
                                        onClick={() => setSelectedId(matter.id)}
                                        className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 transition-colors"
                                        style={{
                                            backgroundColor: isSelected ? "#efe9df" : "transparent",
                                        }}
                                    >
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2.5">
                                                <span className="font-medium text-sm">{matter.codename}</span>
                                                <span
                                                    className="text-xs px-2 py-0.5 rounded"
                                                    style={{
                                                        backgroundColor: "rgba(31,27,22,0.06)",
                                                        color: "#5e554a",
                                                    }}
                                                >
                                                    {matter.tier}
                                                </span>
                                            </div>
                                            <div className="text-xs" style={{ color: "#6f6657" }}>
                                                {matter.id} · Partner: {matter.targetPartner} · {matter.stack.join(", ")}
                                            </div>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <div className="text-xs font-medium" style={{ color: statusColor }}>
                                                {matter.stage} · {matter.riskStatus}
                                            </div>
                                            <div className="text-xs mt-0.5" style={{ color: "#6f6657" }}>
                                                {matter.updatedAt}
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    {/* Right: Dossier Detail & Actions */}
                    <section
                        className="lg:col-span-5 rounded-2xl border overflow-hidden flex flex-col"
                        style={{
                            backgroundColor: "#fdfbf7",
                            borderColor: "rgba(31,27,22,0.1)",
                        }}
                    >
                        <div
                            className="px-6 py-4 border-b flex items-center justify-between"
                            style={{
                                backgroundColor: "#efe9df",
                                borderColor: "rgba(31,27,22,0.1)",
                            }}
                        >
                            <span className="inline-flex items-center gap-2 text-sm font-medium">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src="/brand/culper-quill-black.png" alt="" className="h-4 w-auto block opacity-80" />
                                <span>{selected.codename}</span>
                            </span>
                            <span className="text-xs font-mono" style={{ color: "#6f6657" }}>
                                {selected.id}
                            </span>
                        </div>

                        <div className="p-6 space-y-5 flex-1">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <div className="text-xs mb-1" style={{ color: "#6f6657" }}>
                                        Current Stage
                                    </div>
                                    <div className="font-medium">{selected.stage}</div>
                                </div>
                                <div>
                                    <div className="text-xs mb-1" style={{ color: "#6f6657" }}>
                                        Ring Attaché
                                    </div>
                                    <div className="font-medium">{selected.attache}</div>
                                </div>
                                <div>
                                    <div className="text-xs mb-1" style={{ color: "#6f6657" }}>
                                        Partner Onboarding
                                    </div>
                                    <div className="font-medium">{selected.targetPartner}</div>
                                </div>
                                <div>
                                    <div className="text-xs mb-1" style={{ color: "#6f6657" }}>
                                        Geofence Matrix
                                    </div>
                                    <div className="font-medium">
                                        {selected.jurisdictionsClear > 0
                                            ? `${selected.jurisdictionsClear} clear / ${selected.jurisdictionsBlocked} blocked`
                                            : "Pending Recon"}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="text-xs mb-2" style={{ color: "#6f6657" }}>
                                    Verified Provider Modules
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {selected.stack.map((item) => (
                                        <span
                                            key={item}
                                            className="text-xs px-2.5 py-1 rounded-md border"
                                            style={{
                                                borderColor: "rgba(31,27,22,0.12)",
                                                backgroundColor: "#f7f4ee",
                                            }}
                                        >
                                            {item}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-2 flex flex-wrap gap-2">
                                {selected.stage !== "Clearance" && (
                                    <button
                                        type="button"
                                        onClick={() => advanceStage(selected.id)}
                                        className="px-4 py-2 rounded-lg text-sm font-medium text-white"
                                        style={{ backgroundColor: "#2f5da8" }}
                                    >
                                        Advance to {STAGES[STAGES.indexOf(selected.stage) + 1]}
                                    </button>
                                )}
                                <Link
                                    href="/assistant"
                                    className="px-4 py-2 rounded-lg text-sm font-medium border"
                                    style={{ borderColor: "rgba(31,27,22,0.15)" }}
                                >
                                    Draft Starter Memo
                                </Link>
                            </div>
                        </div>
                    </section>
                </div>

                {/* Pre-Reviewed Provider Module Registry */}
                <section
                    className="rounded-2xl border overflow-hidden"
                    style={{
                        backgroundColor: "#fdfbf7",
                        borderColor: "rgba(31,27,22,0.1)",
                    }}
                >
                    <div
                        className="px-6 py-4 border-b flex items-center justify-between"
                        style={{
                            backgroundColor: "#efe9df",
                            borderColor: "rgba(31,27,22,0.1)",
                        }}
                    >
                        <span className="inline-flex items-center gap-2 text-sm font-medium">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/brand/culper-quill-black.png" alt="" className="h-4 w-auto block opacity-80" />
                            <span>Pre-Reviewed Infrastructure Modules</span>
                        </span>
                        <span className="text-xs" style={{ color: "#6f6657" }}>
                            Reusable legal analysis blocks for faster opinions
                        </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x" style={{ borderColor: "rgba(31,27,22,0.08)" }}>
                        {PROVIDER_MODULES.map((mod) => (
                            <div key={mod.code} className="p-5 space-y-1">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-mono" style={{ color: "#2f5da8" }}>
                                        Module {mod.code}
                                    </span>
                                    <span className="text-xs" style={{ color: "#15803d" }}>
                                        Reviewed {mod.reviewed}
                                    </span>
                                </div>
                                <div className="text-sm font-medium">{mod.name}</div>
                                <div className="text-xs" style={{ color: "#6f6657" }}>
                                    {mod.category} · {mod.custody}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Frontier Editorial Plate */}
                <figure
                    className="rounded-2xl border p-2"
                    style={{
                        backgroundColor: "#fdfbf7",
                        borderColor: "rgba(31,27,22,0.1)",
                    }}
                >
                    <div className="overflow-hidden rounded-xl" style={{ aspectRatio: "21 / 7", backgroundColor: "#cdd6e6" }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src="/brand/plate-prairie.png"
                            alt="Montana prairie and mountain range"
                            className="w-full h-full object-cover block"
                            style={{ objectPosition: "50% 60%" }}
                        />
                    </div>
                    <figcaption className="flex items-center justify-between gap-4 px-2 pt-3 pb-1">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/brand/culper-quill-black.png" alt="Culper" className="h-6 w-auto block" />
                        <span className="text-xs" style={{ color: "#5e554a" }}>
                            Open ground ahead · Culper Operational Hub
                        </span>
                    </figcaption>
                </figure>
            </main>
        </div>
    );
}
