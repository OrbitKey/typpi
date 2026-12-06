import type { Metadata } from "next";

// Self-hosted fonts (no network call at build time).
import "@fontsource-variable/inter";
import "@fontsource-variable/noto-sans";
import "@fontsource-variable/noto-sans-jp";
import "@fontsource-variable/noto-sans-sc";
import "@fontsource-variable/noto-sans-kr";
import "@fontsource-variable/noto-sans-arabic";
import "@fontsource-variable/noto-sans-devanagari";
import "@fontsource-variable/noto-sans-bengali";
import "@fontsource-variable/noto-sans-sinhala";
import "@fontsource/noto-sans-myanmar";

import { AnalyticsProvider } from "@/components/analytics/analytics-provider";
import { LocaleProvider } from "@/components/i18n/locale-provider";

import "./globals.css";

const title = "Typpi – Learn to type Japanese by chatting";
const description =
  "Practice real Japanese messages with friends, managers and landlords. Type romaji, pick the right kanji, and learn Japanese you can use in Japan. Free to try.";

export const metadata: Metadata = {
  metadataBase: new URL("https://typpi.app"),
  title,
  description,
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "Typpi",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">
        <LocaleProvider>
          <AnalyticsProvider>{children}</AnalyticsProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
