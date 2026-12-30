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
 * PVUV's script replaces the queue function when it runs, after deciding
 * whether it may store its own identifier.
 */
export function hasPvuvDecidedStorage(): boolean {
  return typeof window.pvuv === "function" && window.pvuv.q === undefined;
}

/**
 * Whether PVUV stores its own identifier for this visitor on this page load.
 * `_pv_id` alone is no proof: it can be left from an earlier visit when the
 * script is blocked, or when it now counts the visitor without cookies. Each
 * time it may store, it also writes `_pv_sid` as `<session>.<time>.<day>...`,
 * so that time has to fall within this page load.
 */
export function pvuvStoresIdentifier(): boolean {
  const sessionTime = /(?:^|;\s*)_pv_sid=[^.;]*\.(\d+)/.exec(document.cookie)?.[1];
  return (
    hasPvuvDecidedStorage() &&
    /(?:^|;\s*)_pv_id=[^;]/.test(document.cookie) &&
    Number(sessionTime ?? 0) >= performance.timeOrigin
  );
}

/**
 * Keeps the group for later visits, but only where PVUV stores its own
 * identifier now. Everywhere else any earlier group is removed. Written again
 * on every visit, because browsers such as Safari shorten the life of cookies
 * set by scripts.
 */
export function storeHomeEntryVariant(
  variant: HomeEntryVariant,
  mayStore: boolean,
): void {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  const attributes = `; Path=/; SameSite=Lax${secure}`;

  if (mayStore && pvuvStoresIdentifier()) {
    document.cookie = `${HOME_ENTRY_COOKIE}=${variant}; Max-Age=${HOME_ENTRY_COOKIE_MAX_AGE}${attributes}`;
  } else if (new RegExp(`(?:^|;\\s*)${HOME_ENTRY_COOKIE}=`).test(document.cookie)) {
    document.cookie = `${HOME_ENTRY_COOKIE}=; Max-Age=0${attributes}`;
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
