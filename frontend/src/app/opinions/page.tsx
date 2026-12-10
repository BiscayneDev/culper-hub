"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    advanceStage,
    DEFAULT_RING,
    loadCases,
    loadRing,
    saveRing,
    STAGE_ORDER,
    upsertCase,
    type CaseStage,
    type CulperCase,
    type RingMember,
} from "@/app/lib/culperCases";

const STAGE_COLORS: Record<CaseStage, string> = {
    "Intake": "rgba(31,27,22,0.08)",
    "Attorney Review": "rgba(191,131,43,0.14)",
    "Opinion Draft": "rgba(47,93,168,0.1)",
    "Signed": "rgba(47,125,80,0.12)",
};

export default function CulperOpinionsPage() {
    const [cases, setCases] = useState<CulperCase[]>([]);
    const [ring, setRing] = useState<RingMember[]>(DEFAULT_RING);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [mounted, setMounted] = useState(false);
    const [ringOpen, setRingOpen] = useState(false);
    const [scopeOverrides, setScopeOverrides] = useState<Record<string, string>>({});
    const [limitationsText, setLimitationsText] = useState(
        "This opinion is limited to the matters expressly set forth above and the code attestation identified by the cryptographic hash recorded herein. It is rendered solely for the benefit of the addressee and may not be relied upon by any other party. The opinion speaks as of its date and Culper Legal undertakes no obligation to update it for subsequent legal, regulatory, or code changes."
    );

    useEffect(() => {
        const loaded = loadCases();
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time localStorage hydration
        setCases(loaded);
        setRing(loadRing());
        if (loaded.length > 0) setSelectedId(loaded[0].id);
        setMounted(true);
    }, []);

    const selected = useMemo(
        () => cases.find((c) => c.id === selectedId) ?? null,
        [cases, selectedId]
    );

    const scopeText = selected
        ? scopeOverrides[selected.id] ??
          (selected.tier.startsWith("Tier I")
              ? "Whether the platform's non-custodial, wallet-to-wallet spot swapping functionality, as attested by the referenced code hash, does not require money transmitter registration or derivatives licensing in the reviewed jurisdictions."
              : selected.tier.includes("Tier II")
                  ? "Whether the platform's derivatives and leverage functionality, as attested by the referenced code hash, may be offered in the reviewed jurisdictions under the geofence and restrictions described herein."
                  : "Whether the platform's operations as attested by the referenced code hash are permissible under the reviewed legal regimes, subject to the restrictions described herein.")
        : "";

    function editScope(value: string) {
        if (!selected) return;
        setScopeOverrides((prev) => ({ ...prev, [selected.id]: value }));
    }

    function persistCase(updated: CulperCase) {
        const saved = upsertCase(updated);
        setCases((prev) => prev.map((c) => (c.id === saved.id ? saved : c)));
    }

    function advance(c: CulperCase) {
        const next = advanceStage(c.stage);
        if (!next) return;
        persistCase({ ...c, stage: next });
    }

    function updateRingMember(id: string, patch: Partial<RingMember>) {
        const next = ring.map((m) => (m.id === id ? { ...m, ...patch } : m));
        setRing(next);
        saveRing(next);
    }

    const partner = ring.find((m) => m.role === "Partner") ?? ring[0];
    const attache =
        selected
            ? ring.find((m) => m.id === selected.assignedTo) ?? null
            : null;

    const opinionDate = selected ? new Date(selected.updatedAt) : new Date();

    return (
        <div
            className="min-h-screen flex flex-col print:hidden"
            style={{ backgroundColor: "#f7f4ee", color: "#1f1b16" }}
        >
            <style
                dangerouslySetInnerHTML={{
                    __html: `
                        @media print {
                            @page { size: letter; margin: 0.75in; }
                            body { background: #ffffff !important; }
                            body * { visibility: hidden; }
                            #opinion-document, #opinion-document * { visibility: visible; }
                            #opinion-document {
                                position: absolute;
                                inset: 0 auto auto 0;
                                width: 100%;
                                background: #ffffff;
                                color: #1f1b16;
                                padding: 0;
                                border: none;
                            }
                        }
                    `,
                }}
            />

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
                            Opinion Chamber
                        </span>
                    </div>

                    <nav className="hidden md:flex items-center gap-6 text-sm" style={{ color: "#5e554a" }}>
                        <Link href="/clearance" className="hover:text-[#1f1b16] transition-colors">
                            Clearance Pipeline
                        </Link>
                        <Link href="/recon" className="hover:text-[#1f1b16] transition-colors">
                            Recon
                        </Link>
                        <Link href="/matters" className="hover:text-[#1f1b16] transition-colors">
                            Projects
                        </Link>
                        <Link href="/opinions" className="font-medium text-[#1f1b16]">
                            Opinions
                        </Link>
                    </nav>

                    <button
                        type="button"
                        onClick={() => setRingOpen((v) => !v)}
                        className="inline-flex items-center gap-2 text-sm px-3.5 py-1.5 rounded-lg font-medium transition-opacity hover:opacity-90 cursor-pointer"
                        style={{ backgroundColor: "#161513", color: "#efe9de" }}
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/brand/culper-quill-white.png" alt="" className="h-4 w-auto block" />
                        The Ring ({ring.length})
                    </button>
                </div>

                {ringOpen && (
                    <div
                        className="border-t"
                        style={{
                            backgroundColor: "#fdfbf7",
                            borderColor: "rgba(31,27,22,0.1)",
                        }}
                    >
                        <div className="max-w-7xl mx-auto px-6 py-5 space-y-4">
                            <p
                                className="inline-flex items-center gap-2 text-xs uppercase tracking-wider"
                                style={{ color: "#6f6657" }}
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src="/brand/culper-quill-black.png" alt="" className="h-4 w-auto block" />
                                <span>Ring Roster — attorneys authorized to review and sign opinions</span>
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {ring.map((m) => (
                                    <div
                                        key={m.id}
                                        className="rounded-xl border p-4 space-y-2"
                                        style={{
                                            backgroundColor: "#f7f4ee",
                                            borderColor: "rgba(31,27,22,0.1)",
                                        }}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium">{m.role}</span>
                                            <span className="text-xs" style={{ color: "#6f6657" }}>
                                                {m.barAdmissions}
                                            </span>
                                        </div>
                                        <input
                                            type="text"
                                            value={m.name}
                                            onChange={(e) => updateRingMember(m.id, { name: e.target.value })}
                                            className="w-full h-10 px-3 rounded-lg border text-sm outline-none"
                                            style={{
                                                backgroundColor: "#fdfbf7",
                                                borderColor: "rgba(31,27,22,0.18)",
                                                color: "#1f1b16",
                                            }}
                                            aria-label={`${m.role} name`}
                                        />
                                        <input
                                            type="text"
                                            value={m.signatureName}
                                            onChange={(e) => updateRingMember(m.id, { signatureName: e.target.value })}
                                            className="w-full h-10 px-3 rounded-lg border text-sm outline-none"
                                            style={{
                                                backgroundColor: "#fdfbf7",
                                                borderColor: "rgba(31,27,22,0.18)",
                                                color: "#1f1b16",
                                            }}
                                            aria-label={`${m.role} signature block name`}
                                        />
                                        <p className="text-xs" style={{ color: "#6f6657" }}>
                                            Second field is the name as it appears in the printed signature block.
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </header>

            <main className="max-w-7xl w-full mx-auto px-6 py-10 space-y-8 flex-1">
                <div>
                    <p
                        className="inline-flex items-center gap-2 text-xs uppercase tracking-wider mb-1.5"
                        style={{ color: "#6f6657" }}
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/brand/culper-quill-black.png" alt="" className="h-4 w-auto block" />
                        <span>Opinion Chamber</span>
                    </p>
                    <h1 className="text-4xl font-normal tracking-tight font-serif">
                        Legal Opinions
                    </h1>
                    <p className="text-sm mt-2 max-w-2xl" style={{ color: "#5e554a" }}>
                        Cases arrive from Recon intake, move through Ring attorney review, and finish as a
                        printed legal opinion for the client company.
                    </p>
                </div>

                {mounted && cases.length === 0 && (
                    <div
                        className="rounded-2xl border p-10 text-center space-y-3"
                        style={{ backgroundColor: "#fdfbf7", borderColor: "rgba(31,27,22,0.1)" }}
                    >
                        <p className="text-lg font-serif">No cases in the chamber yet.</p>
                        <p className="text-sm" style={{ color: "#5e554a" }}>
                            Run a repository analysis in Recon — the case will land here automatically
                            with its findings, tier, and attestation hash.
                        </p>
                        <Link
                            href="/recon"
                            className="inline-block text-sm px-4 py-2 rounded-lg font-medium"
                            style={{ backgroundColor: "#161513", color: "#efe9de" }}
                        >
                            Open Recon →
                        </Link>
                    </div>
                )}

                {cases.length > 0 && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <aside
                            className="lg:col-span-4 rounded-2xl border overflow-hidden flex flex-col self-start"
                            style={{ backgroundColor: "#fdfbf7", borderColor: "rgba(31,27,22,0.1)" }}
                        >
                            <div
                                className="px-5 py-3.5 border-b flex items-center justify-between"
                                style={{ backgroundColor: "#efe9df", borderColor: "rgba(31,27,22,0.1)" }}
                            >
                                <span className="inline-flex items-center gap-2 text-sm font-medium">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src="/brand/culper-quill-black.png" alt="" className="h-4 w-auto block opacity-80" />
                                    <span>Case Docket</span>
                                </span>
                                <span className="text-xs" style={{ color: "#6f6657" }}>
                                    {cases.length} matters
                                </span>
                            </div>
                            <div className="divide-y" style={{ borderColor: "rgba(31,27,22,0.08)" }}>
                                {cases.map((c) => {
                                    const active = c.id === selectedId;
                                    const assignee = ring.find((m) => m.id === c.assignedTo);
                                    return (
                                        <button
                                            key={c.id}
                                            type="button"
                                            onClick={() => setSelectedId(c.id)}
                                            className="w-full text-left px-5 py-3.5 transition-colors cursor-pointer"
                                            style={{ backgroundColor: active ? "rgba(47,93,168,0.07)" : "transparent" }}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-sm font-medium">{c.codename}</span>
                                                <span className="text-xs font-mono" style={{ color: "#6f6657" }}>
                                                    {c.id}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 mt-1.5 text-xs">
                                                <span
                                                    className="px-2 py-0.5 rounded font-medium"
                                                    style={{
                                                        backgroundColor: STAGE_COLORS[c.stage],
                                                        color: "#1f1b16",
                                                    }}
                                                >
                                                    {c.stage}
                                                </span>
                                                <span style={{ color: "#6f6657" }}>{c.tier}</span>
                                                <span style={{ color: "#6f6657" }}>
                                                    · {assignee ? assignee.name : "Unassigned"}
                                                </span>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </aside>

                        <section className="lg:col-span-8 space-y-6">
                            {selected && (
                                <>
                                    {/* Case control panel */}
                                    <div
                                        className="rounded-2xl border overflow-hidden"
                                        style={{ backgroundColor: "#fdfbf7", borderColor: "rgba(31,27,22,0.1)" }}
                                    >
                                        <div
                                            className="px-6 py-3.5 border-b flex items-center justify-between"
                                            style={{ backgroundColor: "#efe9df", borderColor: "rgba(31,27,22,0.1)" }}
                                        >
                                            <span className="inline-flex items-center gap-2 text-sm font-medium">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img src="/brand/culper-quill-black.png" alt="" className="h-4 w-auto block opacity-80" />
                                                <span>{selected.codename} · {selected.id}</span>
                                            </span>
                                            <span className="text-xs font-mono" style={{ color: "#6f6657" }}>
                                                {selected.repo} · {selected.repoHash}
                                            </span>
                                        </div>
                                        <div className="p-6 space-y-5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                {STAGE_ORDER.map((s, i) => (
                                                    <span key={s} className="inline-flex items-center gap-2 text-xs">
                                                        <span
                                                            className="px-2.5 py-1 rounded font-medium"
                                                            style={{
                                                                backgroundColor:
                                                                    STAGE_ORDER.indexOf(selected.stage) >= i
                                                                        ? "#161513"
                                                                        : "rgba(31,27,22,0.06)",
                                                                color:
                                                                    STAGE_ORDER.indexOf(selected.stage) >= i
                                                                        ? "#efe9de"
                                                                        : "#5e554a",
                                                            }}
                                                        >
                                                            {s}
                                                        </span>
                                                        {i < STAGE_ORDER.length - 1 && (
                                                            <span style={{ color: "#6f6657" }}>→</span>
                                                        )}
                                                    </span>
                                                ))}
                                            </div>

                                            <div className="flex flex-wrap items-end gap-4">
                                                <label className="flex flex-col gap-1.5 text-xs" style={{ color: "#6f6657" }}>
                                                    Assign to Ring attaché
                                                    <select
                                                        value={selected.assignedTo}
                                                        onChange={(e) =>
                                                            persistCase({ ...selected, assignedTo: e.target.value })
                                                        }
                                                        className="h-10 px-3 rounded-lg border text-sm outline-none min-w-56"
                                                        style={{
                                                            backgroundColor: "#fdfbf7",
                                                            borderColor: "rgba(31,27,22,0.18)",
                                                            color: "#1f1b16",
                                                        }}
                                                    >
                                                        <option value="">Unassigned</option>
                                                        {ring.map((m) => (
                                                            <option key={m.id} value={m.id}>
                                                                {m.name} ({m.role})
                                                            </option>
                                                        ))}
                                                    </select>
                                                </label>
                                                <button
                                                    type="button"
                                                    onClick={() => advance(selected)}
                                                    disabled={selected.stage === "Signed"}
                                                    className="h-10 px-4 rounded-lg text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-40 cursor-pointer"
                                                    style={{
                                                        backgroundColor: "#161513",
                                                        color: "#efe9de",
                                                        marginTop: "18px",
                                                    }}
                                                >
                                                    {selected.stage === "Signed"
                                                        ? "Opinion signed"
                                                        : `Advance to ${advanceStage(selected.stage)}`}
                                                </button>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <label className="flex flex-col gap-1.5 text-xs" style={{ color: "#6f6657" }}>
                                                    Client company (as printed)
                                                    <input
                                                        type="text"
                                                        value={selected.clientCompany}
                                                        onChange={(e) =>
                                                            persistCase({ ...selected, clientCompany: e.target.value })
                                                        }
                                                        className="h-10 px-3 rounded-lg border text-sm outline-none"
                                                        style={{
                                                            backgroundColor: "#fdfbf7",
                                                            borderColor: "rgba(31,27,22,0.18)",
                                                            color: "#1f1b16",
                                                        }}
                                                    />
                                                </label>
                                                <label className="flex flex-col gap-1.5 text-xs" style={{ color: "#6f6657" }}>
                                                    Codename
                                                    <input
                                                        type="text"
                                                        value={selected.codename}
                                                        onChange={(e) =>
                                                            persistCase({ ...selected, codename: e.target.value })
                                                        }
                                                        className="h-10 px-3 rounded-lg border text-sm outline-none"
                                                        style={{
                                                            backgroundColor: "#fdfbf7",
                                                            borderColor: "rgba(31,27,22,0.18)",
                                                            color: "#1f1b16",
                                                        }}
                                                    />
                                                </label>
                                            </div>

                                            <div className="space-y-3">
                                                <label className="flex flex-col gap-1.5 text-xs" style={{ color: "#6f6657" }}>
                                                    Question presented / scope of opinion
                                                    <textarea
                                                        value={scopeText}
                                                        onChange={(e) => editScope(e.target.value)}
                                                        rows={4}
                                                        className="px-3 py-2 rounded-lg border text-sm outline-none"
                                                        style={{
                                                            backgroundColor: "#fdfbf7",
                                                            borderColor: "rgba(31,27,22,0.18)",
                                                            color: "#1f1b16",
                                                        }}
                                                    />
                                                </label>
                                                <label className="flex flex-col gap-1.5 text-xs" style={{ color: "#6f6657" }}>
                                                    Limitations &amp; reliance
                                                    <textarea
                                                        value={limitationsText}
                                                        onChange={(e) => setLimitationsText(e.target.value)}
                                                        rows={4}
                                                        className="px-3 py-2 rounded-lg border text-sm outline-none"
                                                        style={{
                                                            backgroundColor: "#fdfbf7",
                                                            borderColor: "rgba(31,27,22,0.18)",
                                                            color: "#1f1b16",
                                                        }}
                                                    />
                                                </label>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => window.print()}
                                                className="h-11 px-5 rounded-lg text-sm font-medium transition-opacity hover:opacity-90 cursor-pointer"
                                                style={{ backgroundColor: "#161513", color: "#efe9de" }}
                                            >
                                                Print Legal Opinion
                                            </button>
                                        </div>
                                    </div>

                                    {/* The printable opinion document */}
                                    <article
                                        id="opinion-document"
                                        className="rounded-2xl border overflow-hidden"
                                        style={{ backgroundColor: "#ffffff", borderColor: "rgba(31,27,22,0.1)" }}
                                    >
                                        <div className="px-10 py-12 max-w-3xl mx-auto space-y-8">
                                            <div className="flex items-start justify-between">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src="/brand/culper-legal-horizontal-black.png"
                                                    alt="Culper Legal"
                                                    className="h-12 w-auto block"
                                                />
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src="/brand/culper-quill-black.png"
                                                    alt=""
                                                    className="h-8 w-auto block"
                                                />
                                            </div>

                                            <div className="text-xs font-mono" style={{ color: "#5e554a" }}>
                                                {opinionDate.toLocaleDateString("en-US", {
                                                    year: "numeric",
                                                    month: "long",
                                                    day: "numeric",
                                                })}
                                            </div>

                                            <div className="text-sm" style={{ color: "#1f1b16" }}>
                                                {selected.clientCompany || selected.codename}
                                                <br />
                                                <span style={{ color: "#5e554a" }}>
                                                    Matter {selected.id} · {selected.tier}
                                                </span>
                                            </div>

                                            <div className="text-center">
                                                <h2 className="text-2xl font-serif tracking-wide">
                                                    LEGAL OPINION
                                                </h2>
                                                <div
                                                    className="mx-auto mt-2 h-px w-24"
                                                    style={{ backgroundColor: "rgba(31,27,22,0.25)" }}
                                                />
                                            </div>

                                            <section className="space-y-3 text-sm leading-relaxed" style={{ color: "#1f1b16" }}>
                                                <h3 className="text-sm font-semibold uppercase tracking-wider">
                                                    I. Question Presented
                                                </h3>
                                                <p>{scopeText}</p>
                                            </section>

                                            <section className="space-y-3 text-sm leading-relaxed" style={{ color: "#1f1b16" }}>
                                                <h3 className="text-sm font-semibold uppercase tracking-wider">
                                                    II. Code Analysis &amp; Attestation
                                                </h3>
                                                <p>
                                                    The conclusions in this opinion rest on an isolated code
                                                    analysis of the repository <em>{selected.repo}</em> (branch
                                                    state {selected.repoHash}) performed by Culper&apos;s
                                                    reconnaissance engine. No source code was retained; the
                                                    analysis is verified against the following cryptographic
                                                    attestation:
                                                </p>
                                                <p className="text-xs font-mono break-all" style={{ color: "#5e554a" }}>
                                                    SHA-256 {selected.attestationSha256}
                                                </p>
                                                <ul className="space-y-2">
                                                    {selected.findings.map((f) => (
                                                        <li key={f} className="flex items-start gap-2">
                                                            <span style={{ color: "#2f5da8" }}>•</span>
                                                            <span>{f}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                                {selected.custodyVerdict && (
                                                    <p>
                                                        <strong>Custody verdict:</strong> {selected.custodyVerdict}
                                                    </p>
                                                )}
                                                {selected.escalations.length > 0 && (
                                                    <div>
                                                        <p className="font-medium">Escalated items reviewed:</p>
                                                        <ul className="mt-1 space-y-1">
                                                            {selected.escalations.map((e) => (
                                                                <li key={e} className="flex items-start gap-2">
                                                                    <span style={{ color: "#bf832b" }}>•</span>
                                                                    <span>{e}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}
                                            </section>

                                            <section className="space-y-3 text-sm leading-relaxed" style={{ color: "#1f1b16" }}>
                                                <h3 className="text-sm font-semibold uppercase tracking-wider">
                                                    III. Opinion
                                                </h3>
                                                <p>
                                                    Based on the foregoing analysis, and subject to the
                                                    limitations stated in Section IV, it is our opinion that the
                                                    platform described above, as attested by the referenced code
                                                    hash, may {selected.tier.startsWith("Tier I") ? "operate on a non-custodial basis in the reviewed jurisdictions without money transmitter registration" : "be offered in the reviewed jurisdictions subject to the geofence and restrictions described in the accompanying jurisdiction matrix"}.
                                                </p>
                                            </section>

                                            <section className="space-y-3 text-sm leading-relaxed" style={{ color: "#1f1b16" }}>
                                                <h3 className="text-sm font-semibold uppercase tracking-wider">
                                                    IV. Limitations &amp; Reliance
                                                </h3>
                                                <p>{limitationsText}</p>
                                            </section>

                                            <section className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-6">
                                                {[attache, partner].map((m, i) =>
                                                    m ? (
                                                        <div key={m.id} className="space-y-8">
                                                            <div className="text-sm" style={{ color: "#1f1b16" }}>
                                                                <div
                                                                    className="h-10 w-56 border-b"
                                                                    style={{ borderColor: "rgba(31,27,22,0.4)" }}
                                                                />
                                                                <div className="mt-1.5 font-medium">
                                                                    {m.signatureName}
                                                                </div>
                                                                <div className="text-xs" style={{ color: "#5e554a" }}>
                                                                    {m.role === "Partner"
                                                                        ? `${m.name} — Partner, Culper Legal`
                                                                        : `${m.name} — ${m.barAdmissions}`}
                                                                </div>
                                                            </div>
                                                            <p className="text-xs" style={{ color: "#5e554a" }}>
                                                                {i === 0 ? "Reviewed and concurred:" : "Approved for issuance:"}
                                                            </p>
                                                        </div>
                                                    ) : null
                                                )}
                                            </section>

                                            <footer
                                                className="pt-6 border-t text-xs leading-relaxed"
                                                style={{ borderColor: "rgba(31,27,22,0.15)", color: "#5e554a" }}
                                            >
                                                Culper Legal · Legal clearance for early-stage crypto and AI
                                                companies · This document was generated from attested code
                                                analysis; the attestation hash above may be independently
                                                verified against the client&apos;s repository state.
                                            </footer>
                                        </div>
                                    </article>
                                </>
                            )}
                        </section>
                    </div>
                )}
            </main>
        </div>
    );
}
