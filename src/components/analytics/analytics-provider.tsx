"use client";

import { useEffect } from "react";

import { identifyUser, initAnalytics } from "@/lib/analytics";
import { loadProfile } from "@/lib/profile";

/** Boots PostHog and identifies the signed-in user (id only). */
export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    initAnalytics();
    let cancelled = false;
    loadProfile().then((result) => {
      if (!cancelled && result?.userId) identifyUser(result.userId);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return children;
}
