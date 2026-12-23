import assert from "node:assert/strict";

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { test, vi } from "vitest";

vi.mock("next/font/google", () => ({
  Geist: () => ({ variable: "font-geist-sans" }),
  Geist_Mono: () => ({ variable: "font-geist-mono" }),
}));

vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-nonce": "test-nonce" }),
}));

vi.mock("@/components/site/site-header", () => ({
  SiteHeader: () => React.createElement("header", null, "header"),
}));

vi.mock("@/components/site/site-footer", () => ({
  SiteFooter: () => React.createElement("footer", null, "footer"),
}));

import RootLayout from "@/app/(default)/layout";
import LocalizedLayout from "@/app/(localized)/[locale]/layout";
import PopupWindowRootLayout from "@/app/(popup-window)/layout";
import { AppDocument } from "@/app/app-shell";

type ScriptLikeProps = {
  children?: React.ReactNode;
  dangerouslySetInnerHTML?: {
    __html?: string;
  };
  id?: string;
  nonce?: string;
  src?: string;
  strategy?: string;
};

function collectScriptLikeProps(node: React.ReactNode): ScriptLikeProps[] {
  const scriptProps: ScriptLikeProps[] = [];

  React.Children.forEach(node, (child) => {
    if (!React.isValidElement(child)) {
      return;
    }

    const props = child.props as ScriptLikeProps;

    if (child.type === "script" || props.id || props.src) {
      scriptProps.push(props);
    }

    scriptProps.push(...collectScriptLikeProps(props.children));
  });

  return scriptProps;
}

test("app document schedules an idle-loaded Microsoft Clarity bootstrap after hydration", async () => {
  const document = AppDocument({
    children: React.createElement("main", null, "content"),
    lang: "en",
  });
  const clarityScript = collectScriptLikeProps(document).find(
    ({ id }) => id === "microsoft-clarity",
  );
  const bootstrap = clarityScript?.dangerouslySetInnerHTML?.__html ?? "";

  assert.ok(clarityScript);
  assert.equal(clarityScript.strategy, "afterInteractive");
  assert.match(bootstrap, /wbgnxnkr0m/);
  assert.match(bootstrap, /c\[a\]=c\[a\]\|\|function/);
  assert.match(bootstrap, /requestIdleCallback/);
  assert.match(bootstrap, /https:\/\/www\.clarity\.ms\/tag/);
});

test("root layout injects the Ahrefs analytics script with the site data key", async () => {
  const markup = renderToStaticMarkup(
    await RootLayout({
      children: React.createElement("main", null, "content"),
    }),
  );

  assert.match(markup, /https:\/\/analytics\.ahrefs\.com\/analytics\.js/);
  assert.match(markup, /data-key="NQce666pfXHzSj3WBXaUIQ"/);
});

test("app document mounts the Google Analytics gtag snippet", async () => {
  const document = AppDocument({
    children: React.createElement("main", null, "content"),
    lang: "en",
  });
  const scriptProps = collectScriptLikeProps(document);
  const googleLoaderScript = scriptProps.find(
    ({ src }) =>
      src === "https://www.googletagmanager.com/gtag/js?id=G-1FB0KM19XV",
  );
  const googleBootstrapScript = scriptProps.find(
    ({ id }) => id === "google-analytics",
  );

  assert.ok(googleLoaderScript);
  assert.ok(googleBootstrapScript?.dangerouslySetInnerHTML);
  assert.match(
    googleBootstrapScript.dangerouslySetInnerHTML.__html ?? "",
    /window\.dataLayer = window\.dataLayer \|\| \[\];/,
  );
  assert.match(
    googleBootstrapScript.dangerouslySetInnerHTML.__html ?? "",
    /gtag\('config', 'G-1FB0KM19XV'\);/,
  );
});

test("app document passes the request nonce to every script", async () => {
  const document = AppDocument({
    children: React.createElement("main", null, "content"),
    lang: "en",
    nonce: "test-nonce",
  });
  const scripts = collectScriptLikeProps(document);

  assert.ok(scripts.length > 0);
  for (const script of scripts) {
    assert.equal(script.nonce, "test-nonce", script.src ?? script.id);
  }
});

test("localized layout defines an html lang that matches the active locale", async () => {
  const markup = renderToStaticMarkup(
    await LocalizedLayout({
      children: React.createElement("main", null, "content"),
      params: Promise.resolve({ locale: "ja" }),
    }),
  );

  assert.match(markup, /<html[^>]*lang="ja"/);
  assert.match(
    markup,
    /<head>[\s\S]*<link[^>]*rel="alternate"[^>]*type="text\/plain"[^>]*href="https:\/\/timeoverlay\.co\/llms\.txt"[^>]*title="LLMs\.txt"[^>]*\/>[\s\S]*<\/head>/,
  );
});

test("root layout emits the global /llms.txt alternate link inside <head>", async () => {
  const markup = renderToStaticMarkup(
    await RootLayout({
      children: React.createElement("main", null, "content"),
    }),
  );

  assert.match(
    markup,
    /<head>[\s\S]*<link[^>]*rel="alternate"[^>]*type="text\/plain"[^>]*href="https:\/\/timeoverlay\.co\/llms\.txt"[^>]*title="LLMs\.txt"[^>]*\/>[\s\S]*<\/head>/,
  );
});

function bodyClassTokens(markup: string): string[] {
  const bodyClass = markup.match(/<body[^>]*\sclass="([^"]*)"/)?.[1];
  assert.ok(bodyClass, "expected <body> to render a class attribute");
  return bodyClass.split(/\s+/).filter(Boolean);
}

// <body> must clip horizontal overflow without becoming a scroll container.
// `overflow-x-hidden` is only allowed as the fallback for browsers without
// `overflow: clip` (Safari < 16), paired with the @supports upgrade to clip.
// `relative` makes <body> the containing block for the absolutely positioned
// honeypot, which the overflow fix relies on.
function assertBodyClipsHorizontalOverflow(markup: string) {
  const tokens = bodyClassTokens(markup);
  assert.ok(tokens.includes("relative"), "expected <body> to keep `relative`");
  assert.ok(
    tokens.includes("supports-[overflow:clip]:overflow-x-clip"),
    "expected <body> to clip horizontal overflow where overflow: clip is supported",
  );
  assert.ok(
    tokens.includes("overflow-x-hidden"),
    "expected <body> to fall back to overflow-x-hidden without overflow: clip support",
  );
  assert.ok(
    !tokens.includes("overflow-x-clip"),
    "expected <body> overflow-x-clip to be gated behind supports-[overflow:clip]",
  );
}

test("root and localized layouts clip horizontal overflow on html and body for LTR and RTL", async () => {
  const rtlMarkup = renderToStaticMarkup(
    await LocalizedLayout({
      children: React.createElement("main", null, "content"),
      params: Promise.resolve({ locale: "ar" }),
    }),
  );

  assert.match(rtlMarkup, /<html[^>]*lang="ar"[^>]*dir="rtl"[^>]*class="[^"]*\boverflow-x-clip\b[^"]*"/);
  assertBodyClipsHorizontalOverflow(rtlMarkup);

  const ltrMarkup = renderToStaticMarkup(
    await RootLayout({
      children: React.createElement("main", null, "content"),
    }),
  );

  assert.match(ltrMarkup, /<html[^>]*lang="en"[^>]*dir="ltr"[^>]*class="[^"]*\boverflow-x-clip\b[^"]*"/);
  assertBodyClipsHorizontalOverflow(ltrMarkup);

  const popupWindowMarkup = renderToStaticMarkup(
    await PopupWindowRootLayout({
      children: React.createElement("main", null, "content"),
    }),
  );

  assert.match(popupWindowMarkup, /<html[^>]*class="[^"]*\boverflow-x-clip\b[^"]*"/);
});
