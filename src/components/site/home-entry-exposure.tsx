"use client";

import { useEffect } from "react";

import {
  hasPvuvDecidedStorage,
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

    // Not before PVUV's deferred script has decided what it may store. It runs
    // before DOMContentLoaded. A script that has not run by load means no, and
    // `storeHomeEntryVariant` then only removes an earlier group.
    const store = () => {
      if (hasPvuvDecidedStorage() || document.readyState === "complete") {
        stopWaiting();
        storeHomeEntryVariant(variant, mayStore);
      }
    };
    const stopWaiting = () => {
      document.removeEventListener("DOMContentLoaded", store);
      window.removeEventListener("load", store);
    };

    // A tab opened in the background has not shown the homepage yet.
    const report = () => {
      if (document.visibilityState !== "visible") {
        return;
      }
      document.removeEventListener("visibilitychange", report);
      trackHomeEntryExposure(variant);
      document.addEventListener("DOMContentLoaded", store);
      window.addEventListener("load", store);
      store();
    };
    document.addEventListener("visibilitychange", report);
    report();

    return () => {
      document.removeEventListener("visibilitychange", report);
      stopWaiting();
    };
  }, [forced, mayStore, variant]);

  return null;
}
