import posthog from "posthog-js";

/**
 * PostHog analytics for the beta funnel.
 * Keys come from env (NEXT_PUBLIC_POSTHOG_KEY, NEXT_PUBLIC_POSTHOG_HOST).
 * No personal data in event properties – only user id via identify after sign-up.
 */

export type AnalyticsEvent =
  | "landing_view"
  | "cta_click"
  | "lesson_start"
  | "first_keystroke"
  | "exchange_complete"
  | "hint_used"
  | "lesson_complete"
  | "quiz_complete"
  | "language_changed"
  | "language_notice_dismissed"
  | "signup_start"
  | "signup_complete"
  | "paywall_view"
  | "checkout_start"
  | "purchase"
  | "companies_contact_click";

type Props = Record<string, string | number | boolean | null | undefined>;

let started = false;

function key() {
  return process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim() || "";
}

/** Init once in the browser. No-op without a key (local/dev without PostHog). */
export function initAnalytics() {
  if (typeof window === "undefined" || started) return;
  const apiKey = key();
  if (!apiKey) return;
  posthog.init(apiKey, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() || "https://us.i.posthog.com",
    person_profiles: "identified_only",
    capture_pageview: false,
    capture_pageleave: true,
  });
  started = true;
}

export function track(event: AnalyticsEvent, props?: Props) {
  if (typeof window === "undefined" || !key()) return;
  initAnalytics();
  const clean: Record<string, string | number | boolean> = {};
  if (props) {
    for (const [name, value] of Object.entries(props)) {
      if (value === undefined || value === null) continue;
      clean[name] = value;
    }
  }
  posthog.capture(event, clean);
}

/** Attach the signed-in user id. Do not pass email or other PII. */
export function identifyUser(userId: string) {
  if (typeof window === "undefined" || !key() || !userId) return;
  initAnalytics();
  posthog.identify(userId);
}

export function resetAnalytics() {
  if (typeof window === "undefined" || !started) return;
  posthog.reset();
}
