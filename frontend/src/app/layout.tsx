import type { Metadata } from "next";
// Self-hosted Inter and EB Garamond; sets --font-inter and --font-eb-garamond.
import "./fonts/fonts.css";
import "./globals.css";
import { Providers } from "@/app/components/providers";

export const metadata: Metadata = {
    metadataBase: new URL("https://culper-site.vercel.app"),
    title: "Culper — Operational Hub",
    description:
        "AI-native legal opinions platform for crypto and agentic apps built on trusted infrastructure.",
    icons: {
        icon: [
            { url: "/brand/culper-quill-black.png", type: "image/png", media: "(prefers-color-scheme: light)" },
            { url: "/brand/culper-quill-white.png", type: "image/png", media: "(prefers-color-scheme: dark)" },
            { url: "/brand/culper-quill-black.png", type: "image/png" },
        ],
        apple: "/brand/culper-quill-black.png",
    },
    openGraph: {
        type: "website",
        url: "https://culper-site.vercel.app",
        siteName: "Culper",
        title: "Culper — Operational Hub",
        description:
            "AI-native legal opinions platform for crypto and agentic apps built on trusted infrastructure.",
        images: [
            {
                url: "/link-image.jpg",
                width: 1200,
                height: 651,
                alt: "Culper",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "Culper — Operational Hub",
        description:
            "AI-native legal opinions platform for crypto and agentic apps built on trusted infrastructure.",
        images: ["/link-image.jpg"],
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body
                className="font-sans antialiased"
            >
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
