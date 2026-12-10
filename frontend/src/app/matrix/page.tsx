"use client";

import { useState } from "react";
import Link from "next/link";

interface JurisdictionRow {
    jurisdiction: string;
    region: string;
    tier1: "Clear" | "Restricted" | "Blocked";
    tier2: "Clear" | "Restricted" | "Blocked";
    tier3: "Clear" | "Restricted" | "Blocked";
    notes: string;
}

const MATRIX_ROWS: JurisdictionRow[] = [
    {
        jurisdiction: "United States",
        region: "North America",
        tier1: "Clear",
        tier2: "Blocked",
        tier3: "Restricted",
        notes: "Non-custodial spot clear; retail perps blocked under CFTC baseline.",
    },
    {
        jurisdiction: "European Union (MiCA)",
        region: "Europe",
        tier1: "Clear",
        tier2: "Restricted",
        tier3: "Restricted",
        notes: "DeFi front-end disclosures required; derivatives require local attaché.",
    },
    {
        jurisdiction: "United Kingdom",
        region: "Europe",
        tier1: "Clear",
        tier2: "Blocked",
        tier3: "Blocked",
        notes: "FCA retail crypto-derivatives ban applies to Tier II & III.",
    },
    {
        jurisdiction: "Singapore",
        region: "APAC",
        tier1: "Clear",
        tier2: "Clear",
        tier3: "Restricted",
        notes: "Non-custodial routing clear; prediction markets require MAS review.",
    },
    {
        jurisdiction: "Switzerland",
        region: "Europe",
        tier1: "Clear",
        tier2: "Clear",
        tier3: "Clear",
        notes: "FINMA non-custodial software framework clear across Tiers I–III.",
    },
    {
        jurisdiction: "OFAC Sanctioned Territories",
        region: "Global Blocklist",
        tier1: "Blocked",
        tier2: "Blocked",
        tier3: "Blocked",
        notes: "Mandatory edge geofence & RPC blocklist across all tiers.",
    },
];

function badgeStyle(status: "Clear" | "Restricted" | "Blocked") {
    if (status === "Clear") {
        return { backgroundColor: "rgba(21,128,61,0.1)", color: "#15803d" };
    }
    if (status === "Restricted") {
        return { backgroundColor: "rgba(180,83,9,0.1)", color: "#b45309" };
    }
    return { backgroundColor: "rgba(185,28,28,0.1)", color: "#b91c1c" };
}

export default function CulperTabularReviewsPage() {
    const [query, setQuery] = useState("");
    const filtered = MATRIX_ROWS.filter(
        (r) =>
            r.jurisdiction.toLowerCase().includes(query.toLowerCase()) ||
            r.region.toLowerCase().includes(query.toLowerCase()) ||
            r.notes.toLowerCase().includes(query.toLowerCase())
    );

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
                            Tabular Reviews
                        </span>
                    </div>

                    <nav className="hidden md:flex items-center gap-6 text-sm" style={{ color: "#5e554a" }}>
                        <Link href="/clearance" className="hover:text-[#1f1b16] transition-colors">
                            Clearance Pipeline
                        </Link>
                        <Link href="/desk" className="hover:text-[#1f1b16] transition-colors">
                            Assistant
                        </Link>
                        <Link href="/matters" className="hover:text-[#1f1b16] transition-colors">
                            Projects
                        </Link>
                        <Link href="/matrix" className="font-medium text-[#1f1b16]">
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

            <main className="max-w-7xl w-full mx-auto px-6 py-10 space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p
                            className="inline-flex items-center gap-2 text-xs uppercase tracking-wider mb-1.5"
                            style={{ color: "#6f6657" }}
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/brand/culper-quill-black.png" alt="" className="h-4 w-auto block" />
                            <span>Country Matrix &amp; Geofence</span>
                        </p>
                        <h1 className="text-4xl font-normal tracking-tight font-serif">
                            Tabular Regulatory Review
                        </h1>
                    </div>

                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Filter jurisdictions…"
                        className="h-10 px-3.5 rounded-lg border text-sm outline-none w-64"
                        style={{
                            backgroundColor: "#fdfbf7",
                            borderColor: "rgba(31,27,22,0.16)",
                            color: "#1f1b16",
                        }}
                    />
                </div>

                <section
                    className="rounded-2xl border overflow-hidden"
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
                            <span>Jurisdiction Clearance Matrix</span>
                        </span>
                        <span className="text-xs" style={{ color: "#6f6657" }}>
                            Framework K-1182 · Updated Dec 2026
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                            <thead>
                                <tr
                                    className="border-b text-xs uppercase tracking-wider"
                                    style={{
                                        borderColor: "rgba(31,27,22,0.1)",
                                        color: "#6f6657",
                                    }}
                                >
                                    <th className="py-3.5 px-6 font-medium">Jurisdiction</th>
                                    <th className="py-3.5 px-4 font-medium">Tier I · Spot</th>
                                    <th className="py-3.5 px-4 font-medium">Tier II · Perps</th>
                                    <th className="py-3.5 px-4 font-medium">Tier III · Markets</th>
                                    <th className="py-3.5 px-6 font-medium">Counsel Notes</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y" style={{ borderColor: "rgba(31,27,22,0.08)" }}>
                                {filtered.map((row) => (
                                    <tr key={row.jurisdiction} className="hover:bg-black/[0.015]">
                                        <td className="py-4 px-6">
                                            <div className="font-medium">{row.jurisdiction}</div>
                                            <div className="text-xs" style={{ color: "#6f6657" }}>
                                                {row.region}
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <span
                                                className="inline-block text-xs px-2.5 py-0.5 rounded font-medium"
                                                style={badgeStyle(row.tier1)}
                                            >
                                                {row.tier1}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4">
                                            <span
                                                className="inline-block text-xs px-2.5 py-0.5 rounded font-medium"
                                                style={badgeStyle(row.tier2)}
                                            >
                                                {row.tier2}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4">
                                            <span
                                                className="inline-block text-xs px-2.5 py-0.5 rounded font-medium"
                                                style={badgeStyle(row.tier3)}
                                            >
                                                {row.tier3}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-xs" style={{ color: "#5e554a" }}>
                                            {row.notes}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    );
}
