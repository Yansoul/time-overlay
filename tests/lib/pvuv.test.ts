// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://timeoverlay.co/"}
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { trackEvent, trackPvuvOnlyEvent } from "@/lib/analytics/events";
import { trackPvuvEvent } from "@/lib/analytics/pvuv-client";

beforeEach(() => { vi.stubEnv("NODE_ENV", "production"); window.pvuv = vi.fn<(...args: unknown[]) => void>(); window.gtag = vi.fn<(...args: unknown[]) => void>(); });
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); delete window.pvuv; delete window.gtag; });
it("forwards events on production host and preserves existing providers", () => {
  trackPvuvEvent("export_generated", { format: "mp4" }, { hostname: "timeoverlay.co", pathname: "/" });
  expect(window.pvuv).toHaveBeenCalledWith("event", "export_generated", { format: "mp4" });
  trackEvent("export_started", {});
  expect(window.gtag).toHaveBeenCalledWith("event", "export_started", {});
});
it("excludes local, preview, live overlays and development", () => {
  for (const location of [
    { hostname: "localhost", pathname: "/" }, { hostname: "preview.vercel.app", pathname: "/" },
    { hostname: "timeoverlay.co", pathname: "/live" }, { hostname: "timeoverlay.co", pathname: "/live/foo" },
  ]) trackPvuvEvent("editor_viewed", {}, location);
  vi.stubEnv("NODE_ENV", "development");
  trackPvuvEvent("editor_viewed", {}, { hostname: "timeoverlay.co", pathname: "/" });
  expect(window.pvuv).not.toHaveBeenCalled();
});
it("never forwards the return-page purchase event or legacy export alias", () => {
  for (const event of ["pro_purchase_verified", "export_completed"] as const) {
    trackPvuvEvent(event, {}, { hostname: "timeoverlay.co", pathname: "/" });
  }
  expect(window.pvuv).not.toHaveBeenCalled();
});
it("queues before the script loads and isolates analytics failures", () => {
  delete window.pvuv;
  trackPvuvEvent("editor_viewed", {}, { hostname: "timeoverlay.co", pathname: "/" });
  expect((window as Window).pvuv?.q?.length).toBe(1);
  window.pvuv = () => { throw new Error("analytics broken"); };
  expect(() => trackPvuvEvent("editor_viewed", {}, { hostname: "timeoverlay.co", pathname: "/" })).not.toThrow();
});
it("sends pvuv-only properties such as the link number to pvuv and not to Google Analytics", () => {
  const linkId = "0123456789abcdef0123456789abcdef";
  trackEvent("live_link_copied", { mode: "countdown" }, { linkId });
  expect(window.pvuv).toHaveBeenCalledWith("event", "live_link_copied", { mode: "countdown", linkId });
  expect(window.gtag).toHaveBeenCalledWith("event", "live_link_copied", { mode: "countdown" });

  trackEvent("live_link_use_case_answered", { useCase: "other" }, { linkId: null });
  expect(window.pvuv).toHaveBeenLastCalledWith("event", "live_link_use_case_answered", { useCase: "other" });
});
it("sends pvuv-only events to pvuv alone, without empty values", () => {
  trackPvuvOnlyEvent("live_link_question_skipped", { step: "use_case", linkId: null });
  expect(window.pvuv).toHaveBeenCalledWith("event", "live_link_question_skipped", { step: "use_case" });
  expect(window.gtag).not.toHaveBeenCalled();
  expect(window.dataLayer ?? []).toEqual([]);
});
