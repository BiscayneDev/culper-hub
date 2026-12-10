"use client";

/**
 * Culper Ring case store — shared, localStorage-backed persistence for the
 * clearance workflow: Recon intake -> Attorney Review -> Opinion Draft -> Signed.
 * Shared between /recon (intake), /matters (board), and /opinions (chamber).
 */

export type CaseStage = "Intake" | "Attorney Review" | "Opinion Draft" | "Signed";

export interface RingMember {
    id: string;
    name: string;
    role: "Partner" | "Attaché";
    barAdmissions: string;
    signatureName: string;
}

export interface CulperCase {
    id: string;
    codename: string;
    clientCompany: string;
    tier: string;
    stage: CaseStage;
    assignedTo: string; // RingMember.id or "" (unassigned)
    repoHash: string;
    attestationSha256: string;
    repo: string;
    findings: string[];
    escalations: string[];
    starterMemo: string;
    custodyVerdict: string;
    createdAt: string;
    updatedAt: string;
}

const CASES_KEY = "culper_cases_v1";
const RING_KEY = "culper_ring_v1";

export const DEFAULT_RING: RingMember[] = [
    {
        id: "ring-halsey",
        name: "Halsey Huth",
        role: "Partner",
        barAdmissions: "Managing Partner",
        signatureName: "Halsey Huth",
    },
    {
        id: "ring-attache-1",
        name: "M. Vance, Esq.",
        role: "Attaché",
        barAdmissions: "Admitted — US/EU",
        signatureName: "M. Vance",
    },
];

function isBrowser() {
    return typeof window !== "undefined";
}

export function loadRing(): RingMember[] {
    if (!isBrowser()) return DEFAULT_RING;
    try {
        const raw = window.localStorage.getItem(RING_KEY);
        if (!raw) return DEFAULT_RING;
        const parsed = JSON.parse(raw) as RingMember[];
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_RING;
    } catch {
        return DEFAULT_RING;
    }
}

export function saveRing(ring: RingMember[]) {
    if (!isBrowser()) return;
    window.localStorage.setItem(RING_KEY, JSON.stringify(ring));
}

export function loadCases(): CulperCase[] {
    if (!isBrowser()) return [];
    try {
        const raw = window.localStorage.getItem(CASES_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as CulperCase[];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

export function saveCases(cases: CulperCase[]) {
    if (!isBrowser()) return;
    window.localStorage.setItem(CASES_KEY, JSON.stringify(cases));
}

export function upsertCase(c: CulperCase) {
    const cases = loadCases();
    const idx = cases.findIndex((x) => x.id === c.id);
    const stamped = { ...c, updatedAt: new Date().toISOString() };
    if (idx >= 0) cases[idx] = stamped;
    else cases.unshift(stamped);
    saveCases(cases);
    return stamped;
}

export function nextCaseNumber(existing: CulperCase[]): string {
    const year = new Date().getFullYear();
    const nums = existing
        .map((c) => /CLR-\d{4}-(\d+)/.exec(c.id)?.[1])
        .filter((n): n is string => Boolean(n))
        .map((n) => parseInt(n, 10));
    const next = (nums.length > 0 ? Math.max(...nums) : 40) + 1;
    return `CLR-${year}-${String(next).padStart(3, "0")}`;
}

export const STAGE_ORDER: CaseStage[] = ["Intake", "Attorney Review", "Opinion Draft", "Signed"];

export function advanceStage(stage: CaseStage): CaseStage | null {
    const idx = STAGE_ORDER.indexOf(stage);
    if (idx < 0 || idx >= STAGE_ORDER.length - 1) return null;
    return STAGE_ORDER[idx + 1];
}
