export const STAGE_THEMES = [
  "stage-dark",
  "broadcast-slate",
  "clean-minimal",
  "stage-green",
] as const;

export const ROOM_MODES = ["stage", "subathon"] as const;

export type StageThemeId = (typeof STAGE_THEMES)[number];
export type RoomMode = (typeof ROOM_MODES)[number];
export type RoomStatus = "idle" | "running" | "paused";
export type SyncSourcePage =
  | "stage-timer"
  | "event-timer"
  | "presentation-timer"
  | "speaker-timer"
  | "subathon-timer";

export type StageToolSlug =
  | "stage-timer"
  | "event-timer"
  | "presentation-timer"
  | "speaker-timer";

export type RoomSnapshot = {
  roomId: string;
  roomMode?: RoomMode;
  status: RoomStatus;
  durationMs: number;
  capMs?: number | null;
  anchorServerMs: number;
  remainingMsAtAnchor: number;
  warningSeconds: number;
  overtimeEnabled: boolean;
  theme: StageThemeId;
  message: string;
  messageVisible: boolean;
  messageUpdatedAt: number;
  revision: number;
  createdAt: number;
  lastActivityAt: number;
  expiresAt: number;
};

export type RoomPresence = {
  displays: number;
  controllers: number;
};

export type CreateRoomRequest = {
  roomMode?: RoomMode;
  durationSeconds: number;
  capSeconds?: number | null;
  warningSeconds: number;
  overtimeEnabled: boolean;
  theme: StageThemeId;
  initialMessage?: string;
};

export type CreateRoomResponse = {
  roomId: string;
  controlToken: string;
  state: RoomSnapshot;
  serverNowMs: number;
};

export type SnapshotResponse = {
  state: RoomSnapshot;
  presence: RoomPresence;
  serverNowMs: number;
};

export type CommandResponse = {
  state: RoomSnapshot;
  presence: RoomPresence;
  serverNowMs: number;
  deduped?: boolean;
  capHit?: boolean;
};

export type RoomCommandPayload =
  | { type: "start"; commandId?: string; expectedRevision?: number }
  | { type: "pause"; commandId?: string; expectedRevision?: number }
  | {
      type: "reset";
      clearMessage?: boolean;
      commandId?: string;
      expectedRevision?: number;
    }
  | {
      type: "adjust_time";
      deltaSeconds: number;
      commandId?: string;
      expectedRevision?: number;
    }
  | {
      type: "set_duration";
      durationSeconds: number;
      restart?: boolean;
      commandId?: string;
      expectedRevision?: number;
    }
  | {
      type: "set_message";
      text: string;
      visible?: boolean;
      commandId?: string;
      expectedRevision?: number;
    }
  | {
      type: "update_settings";
      warningSeconds?: number;
      overtimeEnabled?: boolean;
      theme?: StageThemeId;
      capSeconds?: number | null;
      commandId?: string;
      expectedRevision?: number;
    };

export type StageThemePalette = {
  id: StageThemeId;
  label: string;
  swatch: string;
  surfaceBg: string;
  digitColor: string;
  progressColor: string;
  cueBg: string;
  cueBorder: string;
  cueText: string;
};

export const STAGE_THEME_PALETTES: Record<StageThemeId, StageThemePalette> = {
  "stage-dark": {
    id: "stage-dark",
    label: "Stage Black",
    swatch: "#FFFFFF",
    surfaceBg: "#000000",
    digitColor: "#FFFFFF",
    progressColor: "#00FF88",
    cueBg: "rgba(255, 255, 255, 0.12)",
    cueBorder: "rgba(255, 255, 255, 0.28)",
    cueText: "#FFFFFF",
  },
  "broadcast-slate": {
    id: "broadcast-slate",
    label: "Broadcast Slate",
    swatch: "#00D4FF",
    surfaceBg: "#090B10",
    digitColor: "#F4F8FF",
    progressColor: "#00D4FF",
    cueBg: "rgba(0, 212, 255, 0.14)",
    cueBorder: "rgba(0, 212, 255, 0.42)",
    cueText: "#E6FAFF",
  },
  "clean-minimal": {
    id: "clean-minimal",
    label: "Clean Dark",
    swatch: "#D4DCEB",
    surfaceBg: "#0A0A0F",
    digitColor: "#F4F7FB",
    progressColor: "#7FA6FF",
    cueBg: "rgba(244, 247, 251, 0.1)",
    cueBorder: "rgba(244, 247, 251, 0.26)",
    cueText: "#F4F7FB",
  },
  "stage-green": {
    id: "stage-green",
    label: "Stage Green",
    swatch: "#00FF88",
    surfaceBg: "#000000",
    digitColor: "#00FF88",
    progressColor: "#00FF88",
    cueBg: "rgba(0, 255, 136, 0.14)",
    cueBorder: "rgba(0, 255, 136, 0.45)",
    cueText: "#E6FFF3",
  },
};
