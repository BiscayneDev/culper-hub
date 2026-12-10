import Link from "next/link";
import { MikeIcon } from "@mike/ui";

interface SiteLogoProps {
    size?: "sm" | "md" | "lg" | "xl";
    className?: string;
    iconClassName?: string;
    animate?: boolean;
    asLink?: boolean;
}

export function SiteLogo({
    size = "md",
    className = "",
    iconClassName = "",
    animate = false,
    asLink = false,
}: SiteLogoProps) {
    const landingHref =
        process.env.NODE_ENV === "production"
            ? "https://culper-legal.vercel.app"
            : "/clearance";
    const logoHeights = {
        sm: 28,
        md: 36,
        lg: 46,
        xl: 58,
    };

    const logo = (
        <span
            className={`inline-flex items-center ${
                animate ? "sidebar-fade-in" : ""
            } ${className}`}
        >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src="/brand/culper-legal-horizontal-black.png"
                alt="Culper Legal"
                style={{ height: logoHeights[size], width: "auto" }}
                className="block dark:hidden"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src="/brand/culper-legal-horizontal-white.png"
                alt="Culper Legal"
                style={{ height: logoHeights[size], width: "auto" }}
                className="hidden dark:block"
            />
        </span>
    );

    if (asLink) {
        return (
            <Link
                href={landingHref}
                className="cursor-pointer hover:opacity-80 transition-opacity"
            >
                {logo}
            </Link>
        );
    }

    return logo;
}
