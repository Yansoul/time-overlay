import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";

import {
  PVUV_API_ORIGIN,
  PVUV_SCRIPT_SRC,
  PVUV_SITE_ID,
} from "@/lib/analytics/pvuv-config";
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

const isProduction =
  process.env.NODE_ENV === "production" &&
  process.env.VERCEL_ENV === "production";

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
 */
export default async function PopupWindowRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const nonce = (await headers()).get(CSP_NONCE_HEADER) ?? undefined;

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {isProduction ? (
          <script
            nonce={nonce}
            defer
            src={PVUV_SCRIPT_SRC}
            data-site={PVUV_SITE_ID}
            data-api={PVUV_API_ORIGIN}
            data-spa="false"
            data-downloads="off"
            data-exit-intent="off"
          />
        ) : null}
      </head>
      <body className="m-0 h-full overflow-hidden bg-[#090B11] p-0 text-foreground">
        {children}
      </body>
    </html>
  );
}
