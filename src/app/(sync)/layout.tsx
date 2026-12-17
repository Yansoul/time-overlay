import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";

import { CSP_NONCE_HEADER } from "@/lib/content-security-policy";

import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "optional",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "optional",
  adjustFontFallback: false,
  fallback: [
    "ui-monospace",
    "SFMono-Regular",
    "Menlo",
    "Monaco",
    "Consolas",
    "monospace",
  ],
});

export const metadata: Metadata = {
  title: "Time Overlay Live Sync",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark",
};

/**
 * Isolated root layout for /sync/display/* and /sync/control/*.
 * Intentionally excludes GA4, Microsoft Clarity, Ahrefs, and default PVUV so
 * #controlToken fragments and room paths can never leak to third-party scripts,
 * and keeps html/body transparent for OBS Browser Source ?mode=transparent.
 */
export default async function SyncRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Keep dynamic so proxy CSP nonce is attached.
  await headers().then((h) => h.get(CSP_NONCE_HEADER));

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      style={{ background: "transparent" }}
    >
      <body
        className="m-0 min-h-full p-0 text-foreground"
        style={{ background: "transparent", backgroundImage: "none" }}
      >
        {children}
      </body>
    </html>
  );
}
