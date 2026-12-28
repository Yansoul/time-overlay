"use client";

import { useEffect } from "react";

import {
  isTouchTablet,
  storeHomeEntryVariant,
  trackHomeEntryExposure,
  type HomeEntryAssignment,
} from "@/lib/experiments/home-entry";

/**
 * Rendered at the same place for both groups, so the exposure is reported under
 * the same conditions and at the same moment whichever version is shown.
 */
export function HomeEntryExposure({
  variant,
  forced,
  mayStore,
}: HomeEntryAssignment) {
  useEffect(() => {
    if (forced || isTouchTablet()) {
      return;
    }

    // A tab opened in the background has not shown the homepage yet.
    const report = () => {
      if (document.visibilityState !== "visible") {
        return;
      }
      document.removeEventListener("visibilitychange", report);
      trackHomeEntryExposure(variant);
    };
    document.addEventListener("visibilitychange", report);
    report();

    // PVUV's deferred script has made its storage decision by the load event.
    const store = () => storeHomeEntryVariant(variant, mayStore);
    if (document.readyState === "complete") {
      store();
    } else {
      window.addEventListener("load", store, { once: true });
    }

    return () => {
      document.removeEventListener("visibilitychange", report);
      window.removeEventListener("load", store);
    };
  }, [forced, mayStore, variant]);

  return null;
}
