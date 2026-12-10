"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { AuthProvider } from "@/app/contexts/AuthContext";
import { UserProfileProvider } from "@/app/contexts/UserProfileContext";
import { MfaLoginGate } from "@/app/components/shared/MfaLoginGate";
import { FullScreenLoader } from "@/app/components/shared/FullScreenLoader";
import { OnboardingGate } from "@/app/components/auth/OnboardingGate";
import { CulperPasswordGate } from "@/app/components/CulperPasswordGate";
import { useInputModality } from "@/app/hooks/useInputModality";
import { AppToasts } from "@/app/components/ui/toast";

export function Providers({ children }: { children: React.ReactNode }) {
    useInputModality();
    const pathname = usePathname();
    const isStandaloneHub =
        pathname === "/" ||
        pathname?.startsWith("/clearance") ||
        pathname?.startsWith("/recon") ||
        pathname?.startsWith("/desk") ||
        pathname?.startsWith("/matters") ||
        pathname?.startsWith("/matrix") ||
        pathname?.startsWith("/opinions");

    if (isStandaloneHub) {
        return (
            <CulperPasswordGate>
                {children}
                <AppToasts />
            </CulperPasswordGate>
        );
    }

    return (
        <CulperPasswordGate>
            <AuthProvider>
                <UserProfileProvider>
                    <Suspense fallback={<FullScreenLoader />}>
                        <MfaLoginGate>
                            <OnboardingGate>{children}</OnboardingGate>
                        </MfaLoginGate>
                    </Suspense>
                    <AppToasts />
                </UserProfileProvider>
            </AuthProvider>
        </CulperPasswordGate>
    );
}
