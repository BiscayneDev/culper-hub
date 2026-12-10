import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export const runtime = "nodejs";
export const maxDuration = 60;

interface TreeItem {
    path: string;
    mode: string;
    type: "blob" | "tree";
    sha: string;
    size?: number;
}

interface DetectedComponent {
    id: string;
    category:
        | "Wallet & Custody"
        | "Spot & DEX Routing"
        | "Perps & Derivatives"
        | "Prediction Markets"
        | "Agentic & Payments"
        | "Geofence & Compliance";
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

function parseGitHubRepo(input: string): { owner: string; repo: string } | null {
    const trimmed = input.trim().replace(/\.git$/, "").replace(/\/+$/, "");
    // Match full URL or owner/repo
    const urlMatch = trimmed.match(/github\.com[/:]([^/\s]+)\/([^/\s#?]+)/i);
    if (urlMatch) {
        return { owner: urlMatch[1], repo: urlMatch[2] };
    }
    const shortMatch = trimmed.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
    if (shortMatch) {
        return { owner: shortMatch[1], repo: shortMatch[2] };
    }
    return null;
}

interface Rule {
    id: string;
    category: DetectedComponent["category"];
    name: string;
    status: DetectedComponent["status"];
    preReviewedModule?: string;
    summary: string;
    patterns: RegExp[];
}

const COMPONENT_RULES: Rule[] = [
    {
        id: "privy",
        category: "Wallet & Custody",
        name: "Privy Embedded Wallets",
        status: "verified",
        preReviewedModule: "MOD-01",
        summary: "Non-custodial embedded wallet SDK; user-controlled MPC key shares.",
        patterns: [/@privy-io\//i, /\bPrivyProvider\b/, /\busePrivy\b/],
    },
    {
        id: "turnkey",
        category: "Wallet & Custody",
        name: "Turnkey Signing Infrastructure",
        status: "verified",
        preReviewedModule: "MOD-02",
        summary: "Hardware-isolated non-custodial key management and policy signing.",
        patterns: [/@turnkey\//i, /\bTurnkeyClient\b/],
    },
    {
        id: "wagmi-viem",
        category: "Wallet & Custody",
        name: "Wagmi / Viem / RainbowKit (Self-Custody)",
        status: "verified",
        summary: "Client-side browser wallet connection; zero server key custody.",
        patterns: [/"wagmi"/i, /"viem"/i, /@rainbow-me\/rainbowkit/i, /@solana\/wallet-adapter/i],
    },
    {
        id: "coinbase-cdp",
        category: "Wallet & Custody",
        name: "Coinbase Developer Platform (CDP)",
        status: "needs_review",
        summary: "Coinbase CDP wallet/SDK detected; verify whether server-managed wallets hold user funds.",
        patterns: [/@coinbase\/cdp/i, /@coinbase\/coinbase-sdk/i, /coinbase-wallet-sdk/i],
    },
    {
        id: "jupiter",
        category: "Spot & DEX Routing",
        name: "Jupiter Aggregator",
        status: "verified",
        preReviewedModule: "MOD-03",
        summary: "Atomic non-custodial Solana swap routing via Jupiter.",
        patterns: [/@jup-ag\//i, /quote-api\.jup\.ag/i, /lite-api\.jup\.ag/i, /\bJupiter\b.*swap/i],
    },
    {
        id: "uniswap",
        category: "Spot & DEX Routing",
        name: "Uniswap Protocol / Router",
        status: "verified",
        summary: "Decentralized spot AMM & Universal Router integration.",
        patterns: [/@uniswap\//i, /UniversalRouter/i, /SwapRouter/i],
    },
    {
        id: "0x-1inch",
        category: "Spot & DEX Routing",
        name: "0x / 1inch Swap Aggregator",
        status: "verified",
        summary: "Non-custodial EVM DEX aggregation API.",
        patterns: [/api\.0x\.org/i, /api\.1inch\./i, /@0x\//i],
    },
    {
        id: "perps-hyperliquid",
        category: "Perps & Derivatives",
        name: "Hyperliquid / Perpetual Futures",
        status: "escalated",
        summary: "Perpetual futures / leveraged derivatives execution detected — triggers Tier II review.",
        patterns: [/hyperliquid/i, /\bperps?\b/i, /\bfundingRate\b/i, /\bleverage\b.*margin/i, /@drift-labs\//i, /@dydxprotocol\//i],
    },
    {
        id: "prediction-markets",
        category: "Prediction Markets",
        name: "Prediction Markets / Event Contracts",
        status: "escalated",
        summary: "Event-contract or prediction market integration detected — triggers Tier III review.",
        patterns: [/polymarket/i, /clob\.polymarket/i, /\bkalshi\b/i, /conditional-tokens/i, /@polymarket\//i],
    },
    {
        id: "agentic-payments",
        category: "Agentic & Payments",
        name: "AI Agent / Autonomous Execution",
        status: "needs_review",
        summary: "Autonomous agent or programmatic payment rail (x402 / PayBox / AI SDK) detected.",
        patterns: [/\bx402\b/i, /\bpaybox\b/i, /@ai-sdk\//i, /\blangchain\b/i, /agentkit/i],
    },
    {
        id: "geofence",
        category: "Geofence & Compliance",
        name: "Geofencing & Sanctions Screening",
        status: "verified",
        summary: "Jurisdiction blocking, GeoIP, or OFAC screening logic detected.",
        patterns: [/\bofac\b/i, /\bgeofenc/i, /\bblockedCountries\b/i, /\bsanctioned\b/i, /x-vercel-ip-country/i, /cf-ipcountry/i],
    },
];

async function fetchGitHubJson<T>(url: string, token?: string): Promise<T> {
    const headers: Record<string, string> = {
        Accept: "application/vnd.github+json",
        "User-Agent": "Culper-Recon-Engine/1.0",
    };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch(url, { headers, cache: "no-store" });
    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`GitHub API ${res.status}: ${text.slice(0, 180) || res.statusText}`);
    }
    return (await res.json()) as T;
}

async function fetchRawFile(owner: string, repo: string, sha: string, token?: string): Promise<string> {
    const headers: Record<string, string> = {
        Accept: "application/vnd.github.raw+json",
        "User-Agent": "Culper-Recon-Engine/1.0",
    };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/git/blobs/${sha}`,
        { headers, cache: "no-store" }
    );
    if (!res.ok) return "";
    const text = await res.text();
    return text.slice(0, 24000);
}

async function maybeEnhanceWithAI(params: {
    repo: string;
    declaredTier: string;
    briefingNotes: string;
    components: DetectedComponent[];
    escalations: EscalationFlag[];
    recommendedTier: string;
    custodyVerdict: string;
}): Promise<string | null> {
    const openaiKey = process.env.OPENAI_API_KEY?.trim();
    const anthropicKey = process.env.ANTHROPIC_API_KEY?.trim();
    if ((!openaiKey || openaiKey === "dev-key") && !anthropicKey) {
        return null;
    }

    const prompt = `You are Culper's senior crypto & AI regulatory analyst. Draft a concise, high-signal Starter Memo (max 220 words, structured with numbered sections) for an independent Ring attorney reviewing this repository.

Repository: ${params.repo}
Declared Tier: ${params.declaredTier || "Not specified"}
Recommended Tier: ${params.recommendedTier}
Custody Verdict: ${params.custodyVerdict}
Founder Briefing Notes: ${params.briefingNotes || "None provided"}
Detected Components: ${JSON.stringify(params.components.map((c) => ({ category: c.category, name: c.name, status: c.status, module: c.preReviewedModule, files: c.evidenceFiles })))}
Escalations: ${JSON.stringify(params.escalations)}

Keep it factual, crisp, and cite the detected components and files. Do not invent facts.`;

    try {
        if (openaiKey && openaiKey !== "dev-key") {
            const res = await fetch("https://api.openai.com/v1/chat/completions", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${openaiKey}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: "gpt-4o-mini",
                    temperature: 0.2,
                    messages: [{ role: "user", content: prompt }],
                }),
            });
            if (res.ok) {
                const data = (await res.json()) as {
                    choices?: Array<{ message?: { content?: string } }>;
                };
                return data.choices?.[0]?.message?.content?.trim() || null;
            }
        }
        if (anthropicKey) {
            const res = await fetch("https://api.anthropic.com/v1/messages", {
                method: "POST",
                headers: {
                    "x-api-key": anthropicKey,
                    "anthropic-version": "2023-06-01",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: "claude-3-5-haiku-latest",
                    max_tokens: 500,
                    messages: [{ role: "user", content: prompt }],
                }),
            });
            if (res.ok) {
                const data = (await res.json()) as {
                    content?: Array<{ text?: string }>;
                };
                return data.content?.[0]?.text?.trim() || null;
            }
        }
    } catch {
        return null;
    }
    return null;
}

export async function POST(req: NextRequest) {
    try {
        const body = (await req.json()) as {
            repoUrl?: string;
            branch?: string;
            githubToken?: string;
            briefingNotes?: string;
            declaredTier?: string;
        };

        const parsed = parseGitHubRepo(body.repoUrl || "");
        if (!parsed) {
            return NextResponse.json(
                { error: "Enter a valid GitHub repository URL (e.g. https://github.com/owner/repo)." },
                { status: 400 }
            );
        }

        const { owner, repo } = parsed;
        const token = body.githubToken?.trim() || process.env.GITHUB_TOKEN?.trim() || undefined;

        // 1. Fetch repo metadata
        const repoMeta = await fetchGitHubJson<{
            full_name: string;
            default_branch: string;
            description: string | null;
            private: boolean;
            language: string | null;
        }>(`https://api.github.com/repos/${owner}/${repo}`, token);

        const targetBranch = body.branch?.trim() || repoMeta.default_branch || "main";

        // 2. Fetch recursive git tree
        const treeRes = await fetchGitHubJson<{
            sha: string;
            tree: TreeItem[];
            truncated: boolean;
        }>(
            `https://api.github.com/repos/${owner}/${repo}/git/trees/${encodeURIComponent(targetBranch)}?recursive=1`,
            token
        );

        const blobs = treeRes.tree.filter((item) => item.type === "blob");

        // 3. Select high-signal files to inspect in memory
        const manifestPattern = /(^|\/)(package\.json|Cargo\.toml|pyproject\.toml|go\.mod|foundry\.toml|hardhat\.config\.(ts|js)|README\.md)$/i;
        const signalSourcePattern = /(wallet|privy|turnkey|swap|jupiter|uniswap|perp|margin|leverage|market|polymarket|kalshi|geofenc|sanction|ofac|middleware|agent|x402|paybox|custody|signer)/i;
        const codeExt = /\.(ts|tsx|js|jsx|py|rs|sol|go|json)$/i;

        const manifests = blobs
            .filter((b) => manifestPattern.test(b.path) && (b.size ?? 0) < 200_000)
            .slice(0, 6);

        const signalSources = blobs
            .filter(
                (b) =>
                    !manifestPattern.test(b.path) &&
                    codeExt.test(b.path) &&
                    signalSourcePattern.test(b.path) &&
                    !/node_modules|dist\/|build\/|\.test\.|\.spec\.|lock\.json/i.test(b.path) &&
                    (b.size ?? 0) < 120_000
            )
            .slice(0, 10);

        const toInspect = [...manifests, ...signalSources];

        // 4. Fetch contents in memory and compute cryptographic attestation hash
        const inspectedContents = await Promise.all(
            toInspect.map(async (item) => ({
                path: item.path,
                sha: item.sha,
                content: await fetchRawFile(owner, repo, item.sha, token),
            }))
        );

        const hash = crypto.createHash("sha256");
        hash.update(`${repoMeta.full_name}@${treeRes.sha}\n`);
        for (const f of inspectedContents) {
            hash.update(`${f.path}:${f.sha}\n`);
        }
        const attestationSha = hash.digest("hex");

        // 5. Run deterministic component & risk detection across paths + contents
        const detected: DetectedComponent[] = [];

        for (const rule of COMPONENT_RULES) {
            const evidenceFiles = new Set<string>();

            // Check file paths across the whole tree
            for (const b of blobs) {
                if (rule.patterns.some((re) => re.test(b.path))) {
                    evidenceFiles.add(b.path);
                }
            }
            // Check inspected file contents
            for (const f of inspectedContents) {
                if (rule.patterns.some((re) => re.test(f.content))) {
                    evidenceFiles.add(f.path);
                }
            }

            if (evidenceFiles.size > 0) {
                detected.push({
                    id: rule.id,
                    category: rule.category,
                    name: rule.name,
                    status: rule.status,
                    preReviewedModule: rule.preReviewedModule,
                    summary: rule.summary,
                    evidenceFiles: Array.from(evidenceFiles).slice(0, 6),
                });
            }
        }

        // 6. Check custody & compliance escalations
        const escalations: EscalationFlag[] = [];

        const hasPerps = detected.some((c) => c.category === "Perps & Derivatives");
        const hasPrediction = detected.some((c) => c.category === "Prediction Markets");
        const hasAgentic = detected.some((c) => c.category === "Agentic & Payments");
        const hasGeofence = detected.some((c) => c.category === "Geofence & Compliance");

        const serverKeyFiles = inspectedContents
            .filter((f) =>
                /(PRIVATE_KEY|MNEMONIC|SEED_PHRASE|wallet\.signTransaction|Keypair\.fromSecretKey)/i.test(
                    f.content
                )
            )
            .map((f) => f.path);

        if (serverKeyFiles.length > 0) {
            escalations.push({
                severity: "high",
                title: "Potential server-side key handling detected",
                detail:
                    "References to private keys, mnemonics, or programmatic signing were found. Attorney must confirm whether user funds are ever held in custody.",
                evidenceFiles: serverKeyFiles.slice(0, 4),
            });
        }

        if (hasPerps) {
            const perpsComp = detected.find((c) => c.category === "Perps & Derivatives")!;
            escalations.push({
                severity: "high",
                title: "Derivatives / Perpetuals module requires Tier II review",
                detail:
                    "Perpetual futures or margin logic detected. Requires expanded Tier II country blocklist (US, UK retail, restricted EU venues) and Ring attaché sign-off.",
                evidenceFiles: perpsComp.evidenceFiles,
            });
        }

        if (hasPrediction) {
            const predComp = detected.find((c) => c.category === "Prediction Markets")!;
            escalations.push({
                severity: "high",
                title: "Prediction market / event contract logic requires Tier III review",
                detail:
                    "Event contract integration detected. Narrowest jurisdictional reach; escalate to specialized Ring counsel.",
                evidenceFiles: predComp.evidenceFiles,
            });
        }

        if (!hasGeofence) {
            escalations.push({
                severity: "medium",
                title: "No geofence or OFAC blocklist middleware detected",
                detail:
                    "Could not verify edge country blocking or sanctions screening in the inspected files. Attach Culper's baseline OFAC blocklist before launch.",
                evidenceFiles: [],
            });
        }

        const recommendedTier = hasPrediction
            ? "Tier III — Prediction Markets"
            : hasPerps
            ? "Tier II — Perps & Derivatives"
            : hasAgentic
            ? "Next — Agentic Business"
            : "Tier I — Spot Trading";

        const custodyVerdict =
            serverKeyFiles.length > 0
                ? "Custodial Risk Detected"
                : detected.some((c) => c.category === "Wallet & Custody")
                ? "Non-Custodial"
                : "Needs Attorney Review";

        // 7. Build Starter Memo (AI-enhanced if API key present, else deterministic)
        const aiMemo = await maybeEnhanceWithAI({
            repo: repoMeta.full_name,
            declaredTier: body.declaredTier || "",
            briefingNotes: body.briefingNotes || "",
            components: detected,
            escalations,
            recommendedTier,
            custodyVerdict,
        });

        const fallbackMemo =
            `1. Repository & Attestation\n` +
            `Inspected ${inspectedContents.length} high-signal files out of ${blobs.length} total files in ${repoMeta.full_name} (branch: ${targetBranch}, commit: ${treeRes.sha.slice(0, 8)}). Source code was analyzed in memory and discarded immediately (zero source retention). Attestation SHA-256: ${attestationSha.slice(0, 16)}.\n\n` +
            `2. Component & Custody Assessment\n` +
            `Recommended Scope: ${recommendedTier}. Custody Verdict: ${custodyVerdict}. ` +
            (detected.length > 0
                ? `Detected ${detected.length} material component(s): ${detected.map((d) => `${d.name}${d.preReviewedModule ? ` [${d.preReviewedModule}]` : ""}`).join(", ")}.`
                : `No pre-reviewed crypto/AI SDKs were automatically matched; manual architecture walkthrough recommended.`) +
            `\n\n3. Attorney Escalations & Next Steps\n` +
            (escalations.length > 0
                ? escalations.map((e) => `• [${e.severity.toUpperCase()}] ${e.title}: ${e.detail}`).join("\n")
                : `• No blocking escalations detected. Ready for Ring attorney review and country matrix issuance.`);

        return NextResponse.json({
            attestation: {
                repo: repoMeta.full_name,
                description: repoMeta.description,
                language: repoMeta.language,
                branch: targetBranch,
                commitSha: treeRes.sha.slice(0, 12),
                sha256: attestationSha,
                inspectedFilesCount: inspectedContents.length,
                totalFilesInTree: blobs.length,
                inspectedPaths: inspectedContents.map((f) => f.path),
                sourceRetained: false,
                analyzedAt: new Date().toISOString(),
            },
            recommendedTier,
            custodyVerdict,
            components: detected,
            escalations,
            starterMemo: aiMemo || fallbackMemo,
            aiEnhanced: Boolean(aiMemo),
        });
    } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to analyze repository.";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
