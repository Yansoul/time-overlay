import { isEnabledLocale, type EnabledLocale } from "@/lib/i18n";
import { clampPopupDurationSec } from "./engine";
import {
  DEFAULT_POPUP_CONFIG,
  POPUP_MAX_DURATION_SEC,
  POPUP_MIN_DURATION_SEC,
  POPUP_THEMES,
  type PopupThemeId,
  type PopupTimerConfig,
  type PopupTimerMode,
} from "./types";

export const POPUP_QUICK_PRESETS = [
  { label: "1m", seconds: 60 },
  { label: "5m", seconds: 300 },
  { label: "10m", seconds: 600 },
  { label: "15m", seconds: 900 },
  { label: "25m", seconds: 1500 },
  { label: "45m", seconds: 2700 },
  { label: "60m", seconds: 3600 },
] as const;

export const POPUP_RECENT_STORAGE_KEY = "timeoverlay.popup.recentDurations.v1";
export const POPUP_MAX_RECENT = 3;

/**
 * Safely reads `window.localStorage`. Accessing the getter itself can throw
 * `SecurityError` when third-party or all site storage is disabled.
 */
export function safeLocalStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function formatShortDurationPill(seconds: number): string {
  const safe = clampPopupDurationSec(seconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  if (minutes > 0 && secs === 0) {
    return `${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
}

export function loadRecentPopupDurations(
  storage?: Pick<Storage, "getItem"> | null,
): number[] {
  const resolved = storage === undefined ? safeLocalStorage() : storage;
  if (!resolved) {
    return [];
  }
  try {
    const raw = resolved.getItem(POPUP_RECENT_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    const unique: number[] = [];
    for (const item of parsed) {
      if (
        typeof item === "number" &&
        Number.isInteger(item) &&
        item >= POPUP_MIN_DURATION_SEC &&
        item <= POPUP_MAX_DURATION_SEC &&
        !unique.includes(item)
      ) {
        unique.push(item);
      }
      if (unique.length >= POPUP_MAX_RECENT) {
        break;
      }
    }
    return unique;
  } catch {
    return [];
  }
}

export function saveRecentPopupDuration(
  durationSec: number,
  storage?: Pick<Storage, "getItem" | "setItem"> | null,
): number[] {
  const clamped = clampPopupDurationSec(durationSec);
  const resolved = storage === undefined ? safeLocalStorage() : storage;
  const existing = loadRecentPopupDurations(resolved);
  const next = [clamped, ...existing.filter((item) => item !== clamped)].slice(
    0,
    POPUP_MAX_RECENT,
  );
  if (resolved) {
    try {
      resolved.setItem(POPUP_RECENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota / private mode / SecurityError failures.
    }
  }
  return next;
}

export function parseFreeformDurationInput(raw: string): number | null {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) {
    return null;
  }

  // Colon formats: MM:SS or HH:MM:SS
  if (/^\d{1,3}:\d{1,2}(?::\d{1,2})?$/.test(trimmed)) {
    const parts = trimmed.split(":").map((part) => Number(part));
    if (parts.some((n) => !Number.isInteger(n) || n < 0)) {
      return null;
    }
    if (parts.length === 2) {
      const [m, s] = parts;
      if (s > 59) return null;
      const total = m * 60 + s;
      return total >= POPUP_MIN_DURATION_SEC && total <= POPUP_MAX_DURATION_SEC
        ? total
        : null;
    }
    const [h, m, s] = parts;
    if (m > 59 || s > 59) return null;
    const total = h * 3600 + m * 60 + s;
    return total >= POPUP_MIN_DURATION_SEC && total <= POPUP_MAX_DURATION_SEC
      ? total
      : null;
  }

  // Unit formats: "1h 20m 30s", "25m", "90s", "1.5m"
  if (/[hms]/.test(trimmed)) {
    const unitRegex = /(\d+(?:\.\d+)?)\s*(h|m|s)/g;
    let total = 0;
    let matchedAny = false;
    let remainder = trimmed;
    let match: RegExpExecArray | null;
    while ((match = unitRegex.exec(trimmed)) !== null) {
      matchedAny = true;
      const amount = Number(match[1]);
      const unit = match[2];
      if (!Number.isFinite(amount) || amount < 0) return null;
      if (unit === "h") total += amount * 3600;
      else if (unit === "m") total += amount * 60;
      else if (unit === "s") total += amount;
      remainder = remainder.replace(match[0], "");
    }
    if (!matchedAny || remainder.trim().length > 0) {
      return null;
    }
    const rounded = Math.round(total);
    return rounded >= POPUP_MIN_DURATION_SEC && rounded <= POPUP_MAX_DURATION_SEC
      ? rounded
      : null;
  }

  // Plain integer: treat as minutes (natural quick entry like "25" -> 25:00)
  if (/^\d+$/.test(trimmed)) {
    const minutes = Number(trimmed);
    if (!Number.isInteger(minutes) || minutes < 1) {
      return null;
    }
    const total = minutes * 60;
    return total <= POPUP_MAX_DURATION_SEC ? total : null;
  }

  return null;
}

export type PopupWindowQueryExtras = {
  channel?: string;
  source?: string;
  locale?: EnabledLocale;
  qa?: boolean;
  targetEndTimeMs?: number | null;
  startTimeMs?: number | null;
  initialElapsedMs?: number;
  initialRemainingMs?: number;
};

export function encodePopupPresetQuery(
  config: PopupTimerConfig,
  extra?: PopupWindowQueryExtras,
): URLSearchParams {
  const params = new URLSearchParams();
  params.set("mode", config.mode);
  if (config.mode === "countdown") {
    params.set("sec", String(clampPopupDurationSec(config.durationSec)));
  }
  params.set("theme", config.theme);
  params.set("auto", config.autoStart ? "1" : "0");
  params.set("sound", config.soundEnabled ? "1" : "0");
  params.set("overtime", config.overtimeEnabled ? "1" : "0");
  if (config.label?.trim()) {
    params.set("label", config.label.trim().slice(0, 60));
  }
  if (extra?.locale && extra.locale !== "en") {
    params.set("locale", extra.locale);
  }
  if (extra?.channel) {
    params.set("ch", extra.channel);
  }
  if (extra?.source) {
    params.set("src", extra.source);
  }
  if (
    typeof extra?.targetEndTimeMs === "number" &&
    Number.isFinite(extra.targetEndTimeMs)
  ) {
    params.set("end", String(Math.round(extra.targetEndTimeMs)));
  }
  if (
    typeof extra?.startTimeMs === "number" &&
    Number.isFinite(extra.startTimeMs)
  ) {
    params.set("start", String(Math.round(extra.startTimeMs)));
  }
  if (
    typeof extra?.initialElapsedMs === "number" &&
    Number.isFinite(extra.initialElapsedMs) &&
    extra.initialElapsedMs > 0
  ) {
    params.set("acc", String(Math.round(extra.initialElapsedMs)));
  }
  if (
    typeof extra?.initialRemainingMs === "number" &&
    Number.isFinite(extra.initialRemainingMs)
  ) {
    params.set("rem", String(Math.round(extra.initialRemainingMs)));
  }
  if (extra?.qa) {
    params.set("qa", "1");
  }
  return params;
}

export type DecodedPopupPresetQuery = Partial<PopupTimerConfig> & {
  channel?: string;
  source?: string;
  locale?: EnabledLocale;
  qa?: boolean;
};

export function decodePopupPresetQuery(
  input: string | URLSearchParams,
): DecodedPopupPresetQuery {
  const params =
    typeof input === "string"
      ? new URLSearchParams(input.startsWith("?") ? input.slice(1) : input)
      : input;

  const result: DecodedPopupPresetQuery = {};

  const modeRaw = params.get("mode");
  if (modeRaw === "countdown" || modeRaw === "stopwatch") {
    result.mode = modeRaw as PopupTimerMode;
  }

  const secRaw = params.get("sec") ?? params.get("duration");
  if (secRaw !== null && /^\d+$/.test(secRaw)) {
    const parsed = Number(secRaw);
    if (parsed >= POPUP_MIN_DURATION_SEC && parsed <= POPUP_MAX_DURATION_SEC) {
      result.durationSec = parsed;
    }
  }

  const themeRaw = params.get("theme");
  if (themeRaw && POPUP_THEMES.includes(themeRaw as PopupThemeId)) {
    result.theme = themeRaw as PopupThemeId;
  }

  const autoRaw = params.get("auto");
  if (autoRaw === "1" || autoRaw === "true") result.autoStart = true;
  else if (autoRaw === "0" || autoRaw === "false") result.autoStart = false;

  const soundRaw = params.get("sound");
  if (soundRaw === "1" || soundRaw === "true") result.soundEnabled = true;
  else if (soundRaw === "0" || soundRaw === "false") result.soundEnabled = false;

  const overtimeRaw = params.get("overtime");
  if (overtimeRaw === "1" || overtimeRaw === "true") result.overtimeEnabled = true;
  else if (overtimeRaw === "0" || overtimeRaw === "false")
    result.overtimeEnabled = false;

  const labelRaw = params.get("label");
  if (labelRaw && labelRaw.trim()) {
    result.label = labelRaw.trim().slice(0, 60);
  }

  const localeRaw = params.get("locale");
  if (localeRaw && isEnabledLocale(localeRaw)) {
    result.locale = localeRaw;
  }

  const channelRaw = params.get("ch");
  if (channelRaw && /^[a-zA-Z0-9_-]{4,48}$/.test(channelRaw)) {
    result.channel = channelRaw;
  }

  const sourceRaw = params.get("src");
  if (sourceRaw && /^[a-z0-9-]{2,40}$/.test(sourceRaw)) {
    result.source = sourceRaw;
  }

  const endRaw = params.get("end");
  if (endRaw && /^-?\d{10,15}$/.test(endRaw)) {
    const parsed = Number(endRaw);
    if (Number.isSafeInteger(parsed)) {
      result.targetEndTimeMs = parsed;
    }
  }

  const startRaw = params.get("start");
  if (startRaw && /^-?\d{10,15}$/.test(startRaw)) {
    const parsed = Number(startRaw);
    if (Number.isSafeInteger(parsed)) {
      result.startTimeMs = parsed;
    }
  }

  const accRaw = params.get("acc");
  if (accRaw && /^\d{1,10}$/.test(accRaw)) {
    const parsed = Number(accRaw);
    if (Number.isSafeInteger(parsed) && parsed <= POPUP_MAX_DURATION_SEC * 1000) {
      result.initialElapsedMs = parsed;
    }
  }

  const remRaw = params.get("rem");
  if (remRaw && /^-?\d{1,10}$/.test(remRaw)) {
    const parsed = Number(remRaw);
    if (
      Number.isSafeInteger(parsed) &&
      Math.abs(parsed) <= POPUP_MAX_DURATION_SEC * 1000
    ) {
      result.initialRemainingMs = parsed;
    }
  }

  if (params.get("qa") === "1") {
    result.qa = true;
  }

  return result;
}

export function buildPopupPresetUrl(
  origin: string,
  pathname: string,
  config: PopupTimerConfig,
): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  const cleanPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const params = encodePopupPresetQuery(config);
  return `${cleanOrigin}${cleanPath}?${params.toString()}`;
}

export function buildPopupWindowUrl(
  origin: string,
  config: PopupTimerConfig,
  extra?: PopupWindowQueryExtras,
): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  const params = encodePopupPresetQuery(
    {
      ...DEFAULT_POPUP_CONFIG,
      ...config,
    },
    extra,
  );
  return `${cleanOrigin}/popup-timer/window?${params.toString()}`;
}
