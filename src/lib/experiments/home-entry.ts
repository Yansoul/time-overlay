import { trackPvuvOnlyEvent } from "@/lib/analytics/events";

/** TM-15: three use case entries in the first screen of the English homepage. */
export const HOME_ENTRY_EXPERIMENT = "home_use_case_entry";

export type HomeEntryVariant = "control" | "use_case_entry";
export type HomeEntryUseCase = "live" | "edit" | "popup";

export type HomeEntryAssignment = {
  variant: HomeEntryVariant;
  /** Picked with `?home_entry=`. Forced visits never report or store anything. */
  forced: boolean;
  /** False when the visitor is, or may be, somewhere PVUV stays cookieless. */
  mayStore: boolean;
};

export const HOME_ENTRY_COOKIE = "to_home_entry";
const HOME_ENTRY_COOKIE_MAX_AGE = 30 * 24 * 60 * 60;

export function parseHomeEntryVariant(value: unknown): HomeEntryVariant | null {
  return value === "control" || value === "use_case_entry" ? value : null;
}

/**
 * iPads and tablets in desktop mode send a desktop user agent, so the server
 * cannot tell. The entry row is hidden for the same two conditions in CSS, and
 * these visitors are left out of both groups.
 */
export function isTouchTablet(): boolean {
  return (
    window.CSS?.supports?.("-webkit-touch-callout", "none") === true ||
    window.matchMedia?.("(pointer: coarse)").matches === true
  );
}

/**
 * Keeps the group for later visits, following PVUV's own storage decision: its
 * script writes `_pv_id` only for visitors it may store something for, and
 * removes it when consent is denied. Without it, any earlier group is removed.
 */
export function storeHomeEntryVariant(
  variant: HomeEntryVariant,
  mayStore: boolean,
): void {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  const attributes = `; Path=/; SameSite=Lax${secure}`;
  const stored = new RegExp(`(?:^|;\\s*)${HOME_ENTRY_COOKIE}=([^;]*)`).exec(
    document.cookie,
  )?.[1];

  if (!mayStore || !/(?:^|;\s*)_pv_id=[^;]/.test(document.cookie)) {
    if (stored !== undefined) {
      document.cookie = `${HOME_ENTRY_COOKIE}=; Max-Age=0${attributes}`;
    }
    return;
  }
  if (stored !== variant) {
    document.cookie = `${HOME_ENTRY_COOKIE}=${variant}; Max-Age=${HOME_ENTRY_COOKIE_MAX_AGE}${attributes}`;
  }
}

let exposureReported = false;

/** Test hook: a new page load. */
export function resetHomeEntryExposure(): void {
  exposureReported = false;
}

export function trackHomeEntryExposure(variant: HomeEntryVariant): void {
  if (exposureReported) {
    return;
  }
  exposureReported = true;
  trackPvuvOnlyEvent("exposure", {
    experiment: HOME_ENTRY_EXPERIMENT,
    variant,
  });
}
