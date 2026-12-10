"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { loadCases, type CulperCase } from "@/app/lib/culperCases";

interface MatterProject {
    id: string;
    codename: string;
    tier: "Tier I" | "Tier II" | "Tier III" | "Next";
    stage: "Briefing" | "Reconnaissance" | "Dossier" | "Clearance";
    partner: string;
    attache: string;
    repoHash: string;
    findings: string[];
    updatedAt: string;
}

const INITIAL_PROJECTS: MatterProject[] = [
    {
        id: "CLR-2026-041",
        codename: "Project Kestrel",
        tier: "Tier I",
        stage: "Clearance",
        partner: "Coinbase / Privy",
        attache: "M. Vance, Esq. (US/EU)",
        repoHash: "9f3a7c21 · e0b4c71e",
        findings: [
            "Non-custodial wallet-to-wallet swap confirmed",
            "Privy SDK 4.2.1 verified against Module MOD-01",
            "OFAC baseline blocklist enforced at edge",
        ],
        updatedAt: "2h ago",
    },
    {
        id: "CLR-2026-042",
        codename: "Vanguard Perps",
        tier: "Tier II",
        stage: "Dossier",
        partner: "MoonPay On-Ramp",
        attache: "S. Lindqvist (SG/UK)",
        repoHash: "4b81d0f2 · 7c22a910",
        findings: [
            "Perpetual futures module detected in perps.ts",
            "Escalated to Ring attaché for Tier II review",
            "Expanded UK/US derivatives blocklist attached",
        ],
        updatedAt: "5h ago",
    },
    {
        id: "CLR-2026-043",
        codename: "Oracle Markets",
        tier: "Tier III",
        stage: "Reconnaissance",
        partner: "Stripe / Turnkey",
        attache: "Pending Assignment",
        repoHash: "1e90c3b4 · a7f5512d",
        findings: [
            "Event contract settlement paths under scan",
            "Turnkey MPC signing verified (zero custody)",
        ],
        updatedAt: "1d ago",
    },
    {
        id: "CLR-2026-044",
        codename: "Relay Agent",
        tier: "Next",
        stage: "Briefing",
        partner: "PayBox / Base",
        attache: "Pending Assignment",
        repoHash: "Pending Recon",
        findings: [
            "Autonomous agent spending limits intake complete",
            "Awaiting isolated code reconnaissance window",
        ],
        updatedAt: "Just now",
    },
];

export default function CulperProjectsPage() {
    const [tierFilter, setTierFilter] = useState<string>("All");
    const [projects, setProjects] = useState<MatterProject[]>(INITIAL_PROJECTS);

    // Real cases from Recon intake take precedence over the illustrative set.
    useEffect(() => {
        const real = loadCases();
        if (real.length > 0) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time localStorage hydration
            setProjects(
                real.map((c: CulperCase) => ({
                    id: c.id,
                    codename: c.codename,
                    tier: (c.tier.includes("Tier") ? c.tier.split(" —")[0] : "Next") as MatterProject["tier"],
                    stage: c.stage as MatterProject["stage"],
                    partner: c.clientCompany || c.repo,
                    attache: c.assignedTo || "Pending Assignment",
                    repoHash: c.repoHash,
                    findings: c.findings.slice(0, 4),
                    updatedAt: "Just now",
                }))
            );
        }
    }, []);

    const visible =
        tierFilter === "All"
            ? projects
            : projects.filter((p) => p.tier === tierFilter);

    return (
        <div
            className="min-h-screen flex flex-col"
            style={{ backgroundColor: "#f7f4ee", color: "#1f1b16" }}
        >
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
                            Projects
                        </span>
                    </div>

                    <nav className="hidden md:flex items-center gap-6 text-sm" style={{ color: "#5e554a" }}>
                        <Link href="/clearance" className="hover:text-[#1f1b16] transition-colors">
                            Clearance Pipeline
                        </Link>
                        <Link href="/desk" className="hover:text-[#1f1b16] transition-colors">
                            Assistant
                        </Link>
                        <Link href="/matters" className="font-medium text-[#1f1b16]">
                            Projects
                        </Link>
                        <Link href="/matrix" className="hover:text-[#1f1b16] transition-colors">
                            Tabular Reviews
                        </Link>
                        <Link href="/opinions" className="hover:text-[#1f1b16] transition-colors">
                            Opinions
                        </Link>
                    </nav>

                    <a
                        href="https://culper-legal.vercel.app"
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm px-3.5 py-1.5 rounded-lg font-medium transition-opacity hover:opacity-90"
                        style={{ backgroundColor: "#161513", color: "#efe9de" }}
                    >
                        Landing Page ↗
                    </a>
                </div>
            </header>

            <main className="max-w-7xl w-full mx-auto px-6 py-10 space-y-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p
                            className="inline-flex items-center gap-2 text-xs uppercase tracking-wider mb-1.5"
                            style={{ color: "#6f6657" }}
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/brand/culper-quill-black.png" alt="" className="h-4 w-auto block" />
                            <span>Client Matters</span>
                        </p>
                        <h1 className="text-4xl font-normal tracking-tight font-serif">
                            Active Clearance Projects
                        </h1>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {["All", "Tier I", "Tier II", "Tier III", "Next"].map((tier) => (
                            <button
                                key={tier}
                                type="button"
                                onClick={() => setTierFilter(tier)}
                                className="px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer"
                                style={{
                                    backgroundColor:
                                        tierFilter === tier ? "#161513" : "#fdfbf7",
                                    color: tierFilter === tier ? "#efe9de" : "#1f1b16",
                                    borderColor: "rgba(31,27,22,0.14)",
                                }}
                            >
                                {tier}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {visible.map((p) => (
                        <article
                            key={p.id}
                            className="rounded-2xl border overflow-hidden flex flex-col"
                            style={{
                                backgroundColor: "#fdfbf7",
                                borderColor: "rgba(31,27,22,0.1)",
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
                                    <img
                                        src="/brand/culper-quill-black.png"
                                        alt=""
                                        className="h-4 w-auto block opacity-80"
                                    />
                                    <span>{p.codename}</span>
                                </span>
                                <span className="text-xs font-mono" style={{ color: "#6f6657" }}>
                                    {p.id}
                                </span>
                            </div>

                            <div className="p-6 space-y-4 flex-1">
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                    <span
                                        className="px-2.5 py-0.5 rounded font-medium"
                                        style={{
                                            backgroundColor: "rgba(31,27,22,0.06)",
                                            color: "#1f1b16",
                                        }}
                                    >
                                        {p.tier}
                                    </span>
                                    <span
                                        className="px-2.5 py-0.5 rounded font-medium"
                                        style={{
                                            backgroundColor: "rgba(47,93,168,0.1)",
                                            color: "#2f5da8",
                                        }}
                                    >
                                        {p.stage}
                                    </span>
                                    <span style={{ color: "#6f6657" }}>
                                        Partner: {p.partner}
                                    </span>
                                </div>

                                <ul className="space-y-1.5 text-sm" style={{ color: "#5e554a" }}>
                                    {p.findings.map((f) => (
                                        <li key={f} className="flex items-start gap-2">
                                            <span style={{ color: "#2f5da8" }}>•</span>
                                            <span>{f}</span>
                                        </li>
                                    ))}
                                </ul>

                                <div
                                    className="pt-3 border-t flex items-center justify-between text-xs"
                                    style={{
                                        borderColor: "rgba(31,27,22,0.08)",
                                        color: "#6f6657",
                                    }}
                                >
                                    <span className="font-mono">hash {p.repoHash}</span>
                                    <Link
                                        href="/desk"
                                        className="font-medium underline underline-offset-2"
                                        style={{ color: "#1f1b16" }}
                                    >
                                        Open in Assistant →
                                    </Link>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </main>
        </div>
    );
}
