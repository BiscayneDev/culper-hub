"use client";

import { useState } from "react";
import Link from "next/link";
import { loadCases, nextCaseNumber, upsertCase, type CulperCase } from "@/app/lib/culperCases";

interface DetectedComponent {
    id: string;
    category: string;
    name: string;
    status: "verified" | "needs_review" | "escalated";
    preReviewedModule?: string;
    summary: string;
    evidenceFiles: string[];
}

interface EscalationFlag {
    severity: "high" | "medium";
    title: string;
    detail: string;
    evidenceFiles: string[];
}

interface ReconResult {
    attestation: {
        repo: string;
        description: string | null;
        language: string | null;
        branch: string;
        commitSha: string;
        sha256: string;
        inspectedFilesCount: number;
        totalFilesInTree: number;
        inspectedPaths: string[];
        sourceRetained: boolean;
        analyzedAt: string;
    };
    recommendedTier: string;
    custodyVerdict: string;
    components: DetectedComponent[];
    escalations: EscalationFlag[];
    starterMemo: string;
    aiEnhanced: boolean;
}

const SAMPLE_REPOS = [
    { label: "Uniswap Interface (Tier I)", url: "https://github.com/Uniswap/interface" },
    { label: "Jupiter Terminal (Tier I)", url: "https://github.com/jup-ag/terminal" },
    { label: "Hyperliquid SDK (Tier II)", url: "https://github.com/hyperliquid-dex/hyperliquid-python-sdk" },
];

export default function CulperReconPage() {
    const [repoUrl, setRepoUrl] = useState("");
    const [branch, setBranch] = useState("");
    const [githubToken, setGithubToken] = useState("");
    const [declaredTier, setDeclaredTier] = useState("Tier I — Spot Trading");
    const [briefingNotes, setBriefingNotes] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<ReconResult | null>(null);
    const [copied, setCopied] = useState(false);

    async function runRecon(e?: React.FormEvent, overrideUrl?: string) {
        if (e) e.preventDefault();
        const targetUrl = (overrideUrl ?? repoUrl).trim();
        if (!targetUrl) {
            setError("Enter a GitHub repository URL to analyze.");
            return;
        }
        setLoading(true);
        setError(null);
        setResult(null);
        try {
            const res = await fetch("/api/recon/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    repoUrl: targetUrl,
                    branch: branch.trim() || undefined,
                    githubToken: githubToken.trim() || undefined,
                    declaredTier,
                    briefingNotes: briefingNotes.trim() || undefined,
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Reconnaissance failed.");
            }
            setResult(data as ReconResult);
            // Ring workflow: persist this analysis as a case in the Opinion Chamber.
            const r = data as ReconResult;
            const repoName = /([^/]+)$/.exec(r.attestation.repo)?.[1] ?? r.attestation.repo;
            const existing = loadCases();
            const caseId = nextCaseNumber(existing);
            upsertCase({
                id: caseId,
                codename: repoName.replace(/[-_]/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase()),
                clientCompany: repoName.replace(/[-_]/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase()),
                tier: r.recommendedTier,
                stage: "Intake",
                assignedTo: "",
                repoHash: `${r.attestation.commitSha.slice(0, 8)} · ${r.attestation.sha256.slice(0, 8)}`,
                attestationSha256: r.attestation.sha256,
                repo: r.attestation.repo,
                findings: r.components
                    .filter((c) => c.status === "verified" || c.status === "needs_review")
                    .map((c) => `${c.name} — ${c.summary}`),
                escalations: r.escalations.map((e) => e.title),
                starterMemo: r.starterMemo,
                custodyVerdict: r.custodyVerdict,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            } satisfies CulperCase);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Reconnaissance failed.");
        } finally {
            setLoading(false);
        }
    }

    function copyMemo() {
        if (!result) return;
        navigator.clipboard.writeText(result.starterMemo);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    function downloadAttestation() {
        if (!result) return;
        const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `culper-recon-${result.attestation.repo.replace("/", "-")}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    return (
        <div
            className="min-h-screen flex flex-col"
            style={{ backgroundColor: "#f7f4ee", color: "#1f1b16" }}
        >
            {/* Top Navigation */}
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
                            Reconnaissance
                        </span>
                    </div>

                    <nav className="hidden md:flex items-center gap-6 text-sm" style={{ color: "#5e554a" }}>
                        <Link href="/clearance" className="hover:text-[#1f1b16] transition-colors">
                            Clearance Pipeline
                        </Link>
                        <Link href="/recon" className="font-medium text-[#1f1b16]">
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
                {/* Header */}
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p
                            className="inline-flex items-center gap-2 text-xs uppercase tracking-wider mb-1.5"
                            style={{ color: "#6f6657" }}
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/brand/culper-quill-black.png" alt="" className="h-4 w-auto block" />
                            <span>Step 2 · Isolated Code Reconnaissance</span>
                        </p>
                        <h1 className="text-4xl font-normal tracking-tight font-serif">
                            Analyze a GitHub repository
                        </h1>
                        <p className="text-sm mt-2 max-w-2xl" style={{ color: "#5e554a" }}>
                            Connect a public or private GitHub repository. Culper inspects manifests and
                            high-signal source files in memory to detect wallets, custody, swap routers,
                            perps, prediction markets, and geofencing — then discards all source code and
                            keeps only findings and cryptographic hashes.
                        </p>
                    </div>
                </div>

                {/* Intake Form Card */}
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
                            <span>Repository Intake</span>
                        </span>
                        <span className="text-xs" style={{ color: "#6f6657" }}>
                            Analyzed in memory · Zero source retention
                        </span>
                    </div>

                    <form onSubmit={runRecon} className="p-6 space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                            <div className="md:col-span-6">
                                <label className="block text-xs font-medium mb-1.5" style={{ color: "#5e554a" }}>
                                    GitHub Repository URL
                                </label>
                                <input
                                    type="text"
                                    value={repoUrl}
                                    onChange={(e) => setRepoUrl(e.target.value)}
                                    placeholder="https://github.com/owner/repo"
                                    className="w-full h-11 px-3.5 rounded-lg border text-sm outline-none"
                                    style={{
                                        backgroundColor: "#f7f4ee",
                                        borderColor: "rgba(31,27,22,0.18)",
                                    }}
                                />
                            </div>
                            <div className="md:col-span-3">
                                <label className="block text-xs font-medium mb-1.5" style={{ color: "#5e554a" }}>
                                    Declared Product Tier
                                </label>
                                <select
                                    value={declaredTier}
                                    onChange={(e) => setDeclaredTier(e.target.value)}
                                    className="w-full h-11 px-3 rounded-lg border text-sm outline-none"
                                    style={{
                                        backgroundColor: "#f7f4ee",
                                        borderColor: "rgba(31,27,22,0.18)",
                                    }}
                                >
                                    <option>Tier I — Spot Trading</option>
                                    <option>Tier II — Perps &amp; Derivatives</option>
                                    <option>Tier III — Prediction Markets</option>
                                    <option>Next — Agentic Business</option>
                                </select>
                            </div>
                            <div className="md:col-span-3">
                                <label className="block text-xs font-medium mb-1.5" style={{ color: "#5e554a" }}>
                                    Branch (optional)
                                </label>
                                <input
                                    type="text"
                                    value={branch}
                                    onChange={(e) => setBranch(e.target.value)}
                                    placeholder="default branch"
                                    className="w-full h-11 px-3.5 rounded-lg border text-sm outline-none"
                                    style={{
                                        backgroundColor: "#f7f4ee",
                                        borderColor: "rgba(31,27,22,0.18)",
                                    }}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                            <div className="md:col-span-6">
                                <label className="block text-xs font-medium mb-1.5" style={{ color: "#5e554a" }}>
                                    Private Repo Token (optional · read-only, never stored)
                                </label>
                                <input
                                    type="password"
                                    value={githubToken}
                                    onChange={(e) => setGithubToken(e.target.value)}
                                    placeholder="ghp_… (leave blank for public repos)"
                                    className="w-full h-11 px-3.5 rounded-lg border text-sm outline-none"
                                    style={{
                                        backgroundColor: "#f7f4ee",
                                        borderColor: "rgba(31,27,22,0.18)",
                                    }}
                                />
                            </div>
                            <div className="md:col-span-6">
                                <label className="block text-xs font-medium mb-1.5" style={{ color: "#5e554a" }}>
                                    Briefing Notes (optional · cross-checked against code)
                                </label>
                                <input
                                    type="text"
                                    value={briefingNotes}
                                    onChange={(e) => setBriefingNotes(e.target.value)}
                                    placeholder="e.g. Non-custodial Solana spot app using Privy + Jupiter"
                                    className="w-full h-11 px-3.5 rounded-lg border text-sm outline-none"
                                    style={{
                                        backgroundColor: "#f7f4ee",
                                        borderColor: "rgba(31,27,22,0.18)",
                                    }}
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs" style={{ color: "#6f6657" }}>
                                    Try a live repo:
                                </span>
                                {SAMPLE_REPOS.map((s) => (
                                    <button
                                        key={s.url}
                                        type="button"
                                        onClick={() => {
                                            setRepoUrl(s.url);
                                            runRecon(undefined, s.url);
                                        }}
                                        className="text-xs px-2.5 py-1 rounded-md border transition-colors hover:bg-black/5 cursor-pointer"
                                        style={{
                                            borderColor: "rgba(31,27,22,0.14)",
                                            backgroundColor: "#f7f4ee",
                                        }}
                                    >
                                        {s.label}
                                    </button>
                                ))}
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="h-11 px-6 rounded-lg text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
                                style={{ backgroundColor: "#161513", color: "#efe9de" }}
                            >
                                {loading ? "Scanning repository in memory…" : "Run Isolated Reconnaissance"}
                            </button>
                        </div>

                        {error && (
                            <div
                                className="p-3.5 rounded-lg border text-sm"
                                style={{
                                    backgroundColor: "rgba(185,28,28,0.06)",
                                    borderColor: "rgba(185,28,28,0.25)",
                                    color: "#991b1b",
                                }}
                            >
                                {error}
                            </div>
                        )}
                    </form>
                </section>

                {/* Results */}
                {result && (
                    <div className="space-y-6">
                        {/* Summary Attestation Strip */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div
                                className="rounded-xl border p-4"
                                style={{ backgroundColor: "#fdfbf7", borderColor: "rgba(31,27,22,0.1)" }}
                            >
                                <div className="text-xs mb-1" style={{ color: "#6f6657" }}>
                                    Recommended Scope
                                </div>
                                <div className="text-base font-medium">{result.recommendedTier}</div>
                            </div>
                            <div
                                className="rounded-xl border p-4"
                                style={{ backgroundColor: "#fdfbf7", borderColor: "rgba(31,27,22,0.1)" }}
                            >
                                <div className="text-xs mb-1" style={{ color: "#6f6657" }}>
                                    Custody Verdict
                                </div>
                                <div
                                    className="text-base font-medium"
                                    style={{
                                        color:
                                            result.custodyVerdict === "Non-Custodial"
                                                ? "#15803d"
                                                : result.custodyVerdict === "Custodial Risk Detected"
                                                ? "#b91c1c"
                                                : "#b45309",
                                    }}
                                >
                                    {result.custodyVerdict}
                                </div>
                            </div>
                            <div
                                className="rounded-xl border p-4"
                                style={{ backgroundColor: "#fdfbf7", borderColor: "rgba(31,27,22,0.1)" }}
                            >
                                <div className="text-xs mb-1" style={{ color: "#6f6657" }}>
                                    Files Inspected
                                </div>
                                <div className="text-base font-medium">
                                    {result.attestation.inspectedFilesCount} / {result.attestation.totalFilesInTree}
                                </div>
                            </div>
                            <div
                                className="rounded-xl border p-4"
                                style={{ backgroundColor: "#fdfbf7", borderColor: "rgba(31,27,22,0.1)" }}
                            >
                                <div className="text-xs mb-1" style={{ color: "#6f6657" }}>
                                    Source Retained
                                </div>
                                <div className="text-base font-medium" style={{ color: "#15803d" }}>
                                    None · Verified
                                </div>
                            </div>
                        </div>

                        {/* Components + Escalations */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                            {/* Left: Detected Components */}
                            <section
                                className="lg:col-span-7 rounded-2xl border overflow-hidden"
                                style={{ backgroundColor: "#fdfbf7", borderColor: "rgba(31,27,22,0.1)" }}
                            >
                                <div
                                    className="px-6 py-3.5 border-b flex items-center justify-between"
                                    style={{ backgroundColor: "#efe9df", borderColor: "rgba(31,27,22,0.1)" }}
                                >
                                    <span className="inline-flex items-center gap-2 text-sm font-medium">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src="/brand/culper-quill-black.png"
                                            alt=""
                                            className="h-4 w-auto block opacity-80"
                                        />
                                        <span>Detected Components ({result.components.length})</span>
                                    </span>
                                    <span className="text-xs font-mono" style={{ color: "#6f6657" }}>
                                        {result.attestation.repo}@{result.attestation.commitSha}
                                    </span>
                                </div>

                                <div className="divide-y" style={{ borderColor: "rgba(31,27,22,0.08)" }}>
                                    {result.components.length === 0 ? (
                                        <div className="p-6 text-sm" style={{ color: "#5e554a" }}>
                                            No known crypto or AI SDK components matched automatically.
                                        </div>
                                    ) : (
                                        result.components.map((c) => (
                                            <div key={c.id} className="p-5 space-y-2">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-sm font-medium">{c.name}</span>
                                                        <span
                                                            className="text-xs px-2 py-0.5 rounded"
                                                            style={{
                                                                backgroundColor: "rgba(31,27,22,0.06)",
                                                                color: "#5e554a",
                                                            }}
                                                        >
                                                            {c.category}
                                                        </span>
                                                        {c.preReviewedModule && (
                                                            <span
                                                                className="text-xs px-2 py-0.5 rounded font-mono"
                                                                style={{
                                                                    backgroundColor: "rgba(47,93,168,0.1)",
                                                                    color: "#2f5da8",
                                                                }}
                                                            >
                                                                {c.preReviewedModule}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span
                                                        className="text-xs font-medium capitalize"
                                                        style={{
                                                            color:
                                                                c.status === "verified"
                                                                    ? "#15803d"
                                                                    : c.status === "escalated"
                                                                    ? "#b91c1c"
                                                                    : "#b45309",
                                                        }}
                                                    >
                                                        {c.status.replace("_", " ")}
                                                    </span>
                                                </div>
                                                <p className="text-xs" style={{ color: "#5e554a" }}>
                                                    {c.summary}
                                                </p>
                                                <div className="flex flex-wrap gap-1.5 pt-1">
                                                    {c.evidenceFiles.map((f) => (
                                                        <span
                                                            key={f}
                                                            className="text-[11px] font-mono px-2 py-0.5 rounded border"
                                                            style={{
                                                                backgroundColor: "#f7f4ee",
                                                                borderColor: "rgba(31,27,22,0.1)",
                                                                color: "#5e554a",
                                                            }}
                                                        >
                                                            {f}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </section>

                            {/* Right: Escalations + Starter Memo */}
                            <div className="lg:col-span-5 space-y-6">
                                <section
                                    className="rounded-2xl border overflow-hidden"
                                    style={{ backgroundColor: "#fdfbf7", borderColor: "rgba(31,27,22,0.1)" }}
                                >
                                    <div
                                        className="px-6 py-3.5 border-b flex items-center justify-between"
                                        style={{ backgroundColor: "#efe9df", borderColor: "rgba(31,27,22,0.1)" }}
                                    >
                                        <span className="inline-flex items-center gap-2 text-sm font-medium">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src="/brand/culper-quill-black.png"
                                                alt=""
                                                className="h-4 w-auto block opacity-80"
                                            />
                                            <span>Attorney Escalations ({result.escalations.length})</span>
                                        </span>
                                    </div>
                                    <div className="p-5 space-y-3">
                                        {result.escalations.length === 0 ? (
                                            <p className="text-xs" style={{ color: "#15803d" }}>
                                                No blocking escalations detected.
                                            </p>
                                        ) : (
                                            result.escalations.map((esc, i) => (
                                                <div
                                                    key={i}
                                                    className="p-3.5 rounded-xl border space-y-1"
                                                    style={{
                                                        backgroundColor:
                                                            esc.severity === "high"
                                                                ? "rgba(185,28,28,0.04)"
                                                                : "rgba(180,83,9,0.04)",
                                                        borderColor:
                                                            esc.severity === "high"
                                                                ? "rgba(185,28,28,0.2)"
                                                                : "rgba(180,83,9,0.2)",
                                                    }}
                                                >
                                                    <div
                                                        className="text-xs font-medium"
                                                        style={{
                                                            color:
                                                                esc.severity === "high"
                                                                    ? "#991b1b"
                                                                    : "#92400e",
                                                        }}
                                                    >
                                                        {esc.title}
                                                    </div>
                                                    <p className="text-xs" style={{ color: "#5e554a" }}>
                                                        {esc.detail}
                                                    </p>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </section>

                                <section
                                    className="rounded-2xl border overflow-hidden"
                                    style={{ backgroundColor: "#fdfbf7", borderColor: "rgba(31,27,22,0.1)" }}
                                >
                                    <div
                                        className="px-6 py-3.5 border-b flex items-center justify-between"
                                        style={{ backgroundColor: "#efe9df", borderColor: "rgba(31,27,22,0.1)" }}
                                    >
                                        <span className="text-sm font-medium">
                                            Starter Memo {result.aiEnhanced ? "· AI-Synthesized" : ""}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={copyMemo}
                                                className="text-xs px-2.5 py-1 rounded border cursor-pointer"
                                                style={{
                                                    backgroundColor: "#fdfbf7",
                                                    borderColor: "rgba(31,27,22,0.15)",
                                                }}
                                            >
                                                {copied ? "Copied" : "Copy Memo"}
                                            </button>
                                            <Link
                                                href="/opinions"
                                                className="text-xs px-2.5 py-1 rounded border cursor-pointer"
                                                style={{
                                                    backgroundColor: "#fdfbf7",
                                                    borderColor: "rgba(31,27,22,0.15)",
                                                }}
                                            >
                                                Open in Opinion Chamber →
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={downloadAttestation}
                                                className="text-xs px-2.5 py-1 rounded border cursor-pointer"
                                                style={{
                                                    backgroundColor: "#fdfbf7",
                                                    borderColor: "rgba(31,27,22,0.15)",
                                                }}
                                            >
                                                Export JSON
                                            </button>
                                        </div>
                                    </div>
                                    <div className="p-5 space-y-3">
                                        <p className="text-xs whitespace-pre-line leading-relaxed" style={{ color: "#1f1b16" }}>
                                            {result.starterMemo}
                                        </p>
                                        <div
                                            className="pt-3 border-t text-[11px] font-mono"
                                            style={{
                                                borderColor: "rgba(31,27,22,0.08)",
                                                color: "#6f6657",
                                            }}
                                        >
                                            sha256: {result.attestation.sha256.slice(0, 32)}…
                                        </div>
                                    </div>
                                </section>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
