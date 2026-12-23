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
  title: "Pop Up Timer Window | Time Overlay",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark",
};

/**
 * Isolated minimal root layout for /popup-timer/window.
 * No navigation chrome, no footer, strict noindex/nofollow.
 * PVUV is initialized dynamically inside StandaloneWindowTimer ONLY after
 * installing query-stripping and pageview-dropping redaction (and skipped on
 * ?qa=1 / non-production hosts).
 */
export default async function PopupWindowRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Keep dynamic so proxy CSP nonce is attached.
  await headers().then((h) => h.get(CSP_NONCE_HEADER));

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full overflow-x-clip antialiased`}
    >
      <body className="m-0 h-full overflow-hidden bg-[#090B11] p-0 text-foreground">
        {children}
      </body>
    </html>
  );
}
