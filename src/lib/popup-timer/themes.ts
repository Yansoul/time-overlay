import type { PopupThemeId, PopupTimerPhase } from "./types";

export type PopupThemePalette = {
  id: PopupThemeId;
  swatch: string;
  accentSwatch: string;
  bg: string;
  surface: string;
  border: string;
  text: string;
  mutedText: string;
  progressTrack: string;
  progressFill: string;
  controlBg: string;
  controlBorder: string;
  controlText: string;
  pulseColor: string;
};

const BASE_PALETTES: Record<PopupThemeId, PopupThemePalette> = {
  dark: {
    id: "dark",
    swatch: "#090B11",
    accentSwatch: "#00FF88",
    bg: "#090B11",
    surface: "#121521",
    border: "rgba(255, 255, 255, 0.12)",
    text: "#F4F7FB",
    mutedText: "#94A3B8",
    progressTrack: "rgba(255, 255, 255, 0.12)",
    progressFill: "#00FF88",
    controlBg: "rgba(18, 21, 33, 0.92)",
    controlBorder: "rgba(255, 255, 255, 0.16)",
    controlText: "#F4F7FB",
    pulseColor: "rgba(0, 255, 136, 0.55)",
  },
  light: {
    id: "light",
    swatch: "#F8FAFC",
    accentSwatch: "#059669",
    bg: "#F8FAFC",
    surface: "#FFFFFF",
    border: "rgba(15, 23, 42, 0.14)",
    text: "#0F172A",
    mutedText: "#475569",
    progressTrack: "rgba(15, 23, 42, 0.12)",
    progressFill: "#059669",
    controlBg: "rgba(255, 255, 255, 0.94)",
    controlBorder: "rgba(15, 23, 42, 0.18)",
    controlText: "#0F172A",
    pulseColor: "rgba(5, 150, 105, 0.45)",
  },
  stage: {
    id: "stage",
    swatch: "#050507",
    accentSwatch: "#FFB800",
    bg: "#050507",
    surface: "#111116",
    border: "rgba(255, 255, 255, 0.16)",
    text: "#FFFFFF",
    mutedText: "#CBD5E1",
    progressTrack: "rgba(255, 255, 255, 0.16)",
    progressFill: "#00FF88",
    controlBg: "rgba(12, 12, 16, 0.92)",
    controlBorder: "rgba(255, 255, 255, 0.22)",
    controlText: "#FFFFFF",
    pulseColor: "rgba(255, 184, 0, 0.6)",
  },
  focus: {
    id: "focus",
    swatch: "#071612",
    accentSwatch: "#00E58A",
    bg: "#071612",
    surface: "#0D241D",
    border: "rgba(0, 229, 138, 0.22)",
    text: "#DCFFEC",
    mutedText: "#86C9AA",
    progressTrack: "rgba(0, 229, 138, 0.16)",
    progressFill: "#00E58A",
    controlBg: "rgba(10, 28, 22, 0.92)",
    controlBorder: "rgba(0, 229, 138, 0.28)",
    controlText: "#DCFFEC",
    pulseColor: "rgba(0, 229, 138, 0.55)",
  },
};

export function getPopupThemeBasePalette(theme: PopupThemeId): PopupThemePalette {
  return BASE_PALETTES[theme];
}

export function resolvePopupThemeColors(
  theme: PopupThemeId,
  phase: PopupTimerPhase,
): PopupThemePalette {
  const base = BASE_PALETTES[theme];

  if (theme === "stage") {
    if (phase === "warning") {
      return {
        ...base,
        bg: "#FFB800",
        surface: "#F59E0B",
        border: "rgba(9, 9, 11, 0.25)",
        text: "#09090B",
        mutedText: "#27272A",
        progressTrack: "rgba(9, 9, 11, 0.2)",
        progressFill: "#09090B",
        controlBg: "rgba(9, 9, 11, 0.88)",
        controlBorder: "rgba(255, 255, 255, 0.22)",
        controlText: "#FFFFFF",
        pulseColor: "rgba(9, 9, 11, 0.45)",
      };
    }
    if (phase === "critical" || phase === "overtime") {
      return {
        ...base,
        bg: "#DC2626",
        surface: "#B91C1C",
        border: "rgba(255, 255, 255, 0.3)",
        text: "#FFFFFF",
        mutedText: "#FEE2E2",
        progressTrack: "rgba(255, 255, 255, 0.28)",
        progressFill: "#FFFFFF",
        controlBg: "rgba(24, 9, 9, 0.9)",
        controlBorder: "rgba(255, 255, 255, 0.28)",
        controlText: "#FFFFFF",
        pulseColor: "rgba(255, 255, 255, 0.7)",
      };
    }
    return base;
  }

  if (phase === "overtime") {
    return {
      ...base,
      text: theme === "light" ? "#DC2626" : "#FF5A6E",
      progressFill: theme === "light" ? "#DC2626" : "#FF455E",
      pulseColor: theme === "light" ? "rgba(220, 38, 38, 0.45)" : "rgba(255, 69, 94, 0.6)",
    };
  }

  if (phase === "critical") {
    return {
      ...base,
      progressFill: theme === "light" ? "#DC2626" : "#FF5A6E",
      pulseColor: theme === "light" ? "rgba(220, 38, 38, 0.4)" : "rgba(255, 90, 110, 0.55)",
    };
  }

  if (phase === "warning") {
    return {
      ...base,
      progressFill: theme === "light" ? "#D97706" : "#FFB800",
    };
  }

  return base;
}
