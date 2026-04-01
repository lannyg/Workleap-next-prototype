"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Sidebar } from "@/components/sidebar";
import { CommandBarProvider } from "@/components/command-bar-context";
import { CommandBar } from "@/components/command-bar";
import { NotificationTray } from "@/components/notification-tray";
import OnboardingFlow from "@/components/onboarding-flow";
import FTEOrgHealth from "@/components/fte-org-health";
import type { OnboardingResult } from "@/components/onboarding-flow";

const SURFACE_ROUTES = ["/outlook"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingResult, setOnboardingResult] = useState<OnboardingResult | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const isSurface = SURFACE_ROUTES.some((r) => pathname.startsWith(r));

  if (showOnboarding) {
    return (
      <OnboardingFlow
        onComplete={(result) => {
          setOnboardingResult(result);
          setShowOnboarding(false);
        }}
        onDismiss={() => setShowOnboarding(false)}
      />
    );
  }

  if (isSurface) {
    return (
      <div className="overflow-hidden" style={{ height: "100dvh" }}>
        {children}
      </div>
    );
  }

  return (
    <CommandBarProvider>
      <div className="flex h-screen overflow-hidden bg-atmosphere">
        <div className="flex items-stretch gap-0 p-2 z-10 shrink-0">
          <Sidebar onLogoClick={() => setShowOnboarding(true)} />
        </div>
        <main className="relative flex-1 overflow-hidden">
          <div className="h-full">
            {onboardingResult ? (
              <div className="h-full overflow-y-auto">
                <FTEOrgHealth
                  onboardingResult={onboardingResult}
                  onNavigate={(target) => {
                    setOnboardingResult(null);
                    router.push(`/${target}`);
                  }}
                />
              </div>
            ) : (
              children
            )}
          </div>
          <NotificationTray />
          <CommandBar />
        </main>
      </div>
    </CommandBarProvider>
  );
}
