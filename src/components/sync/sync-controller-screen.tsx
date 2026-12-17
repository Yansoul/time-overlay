"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  ChevronDown,
  Link2,
  MessageSquare,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  Send,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { StageShareModal } from "@/components/stage/stage-share-modal";
import { Button } from "@/components/ui/button";
import { stageToolPages } from "@/content/stage-tools/en";
import { detectClientEnvironment } from "@/lib/analytics/environment";
import { siteConfig } from "@/lib/site";
import {
  readControlTokenFromHash,
  sendSyncCommand,
  SyncApiError,
} from "@/lib/sync/api";
import {
  computeDisplayRenderKey,
  computeProgressRatio,
  computeRemainingMs,
  formatStageCountdown,
  formatWarningAlertLabel,
  getStageTimerPhase,
  selectNewerRoomState,
  SyncClock,
} from "@/lib/sync/clock";
import { computeSyncRoomRef } from "@/lib/sync/room-ref";
import { startSyncAnalytics, trackSyncEvent } from "@/lib/sync/sync-analytics";
import {
  STAGE_THEME_PALETTES,
  STAGE_THEMES,
  type RoomCommandPayload,
  type RoomPresence,
  type RoomSnapshot,
  type StageThemeId,
} from "@/lib/sync/types";
import {
  createSyncWsClient,
  type SyncConnectionState,
} from "@/lib/sync/ws-client";

type SyncControllerScreenProps = {
  roomId: string;
};

const QUICK_CUES_BY_THEME: Record<StageThemeId, readonly string[]> = {
  "stage-dark": stageToolPages["stage-timer"].preset.quickCues,
  "broadcast-slate": stageToolPages["event-timer"].preset.quickCues,
  "clean-minimal": stageToolPages["presentation-timer"].preset.quickCues,
  "stage-green": stageToolPages["speaker-timer"].preset.quickCues,
};

const WARNING_OPTIONS = [
  { label: "Off", seconds: 0 },
  { label: "30s", seconds: 30 },
  { label: "1m", seconds: 60 },
  { label: "2m", seconds: 120 },
  { label: "3m", seconds: 180 },
  { label: "5m", seconds: 300 },
] as const;

export function SyncControllerScreen({ roomId }: SyncControllerScreenProps) {
  const [tokenReady, setTokenReady] = useState(false);
  const [controlToken, setControlToken] = useState<string | null>(null);
  const [unauthorized, setUnauthorized] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const [snapshot, setSnapshot] = useState<RoomSnapshot | null>(null);
  const [remainingMs, setRemainingMs] = useState<number>(0);
  const [presence, setPresence] = useState<RoomPresence>({
    displays: 0,
    controllers: 1,
  });
  const [connection, setConnection] = useState<SyncConnectionState>("connecting");

  const [cueInput, setCueInput] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [commandError, setCommandError] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [durationMinutesDraft, setDurationMinutesDraft] = useState("15");
  const [origin, setOrigin] = useState<string>(siteConfig.url);

  const clockRef = useRef<SyncClock | null>(null);
  const snapshotRef = useRef<RoomSnapshot | null>(null);
  const lastRenderKeyRef = useRef<string | null>(null);
  const roomRefPromiseRef = useRef<Promise<string | null> | null>(null);
  const openedTrackedRef = useRef(false);
  const resetConfirmTimerRef = useRef<number | null>(null);

  const applyRoomState = useCallback((incoming: RoomSnapshot, serverNowMs: number): boolean => {
    const resolved = selectNewerRoomState(snapshotRef.current, incoming);
    if (resolved !== incoming) {
      return false;
    }
    snapshotRef.current = resolved;
    setSnapshot(resolved);
    const nextRemaining = computeRemainingMs(
      resolved,
      clockRef.current?.nowServerMs() ?? serverNowMs,
    );
    lastRenderKeyRef.current = computeDisplayRenderKey(
      nextRemaining,
      resolved.durationMs,
      resolved.warningSeconds,
      resolved.overtimeEnabled,
    );
    setRemainingMs(nextRemaining);
    setDurationMinutesDraft(
      String(Math.max(1, Math.round(resolved.durationMs / 60_000))),
    );
    return true;
  }, []);

  useEffect(() => {
    startSyncAnalytics();
    setOrigin(window.location.origin);
    setControlToken(readControlTokenFromHash(window.location.hash));
    setTokenReady(true);
    roomRefPromiseRef.current = computeSyncRoomRef(roomId);
  }, [roomId]);

  useEffect(() => {
    if (!tokenReady || !controlToken) {
      return;
    }
    const clock = new SyncClock();
    clockRef.current = clock;

    const client = createSyncWsClient({
      roomId,
      role: "controller",
      controlToken,
      callbacks: {
        onSnapshot: (state, serverNowMs, rtt) => {
          if (rtt) {
            clock.observe(serverNowMs, rtt.requestStartPerfMs, rtt.responsePerfMs);
          } else {
            clock.seedIfUnanchored(serverNowMs);
          }
          applyRoomState(state, serverNowMs);

          if (!openedTrackedRef.current) {
            openedTrackedRef.current = true;
            void (roomRefPromiseRef.current ?? computeSyncRoomRef(roomId)).then(
              (roomRef) => {
                trackSyncEvent("sync_controller_opened", {
                  ...(roomRef ? { syncRoomRef: roomRef } : {}),
                  syncDevice: detectClientEnvironment().deviceType,
                });
              },
            );
          }
        },
        onPresence: (nextPresence) => {
          setPresence(nextPresence);
        },
        onClockSample: (serverNowMs, reqStart, resEnd) => {
          clock.observe(serverNowMs, reqStart, resEnd);
        },
        onConnectionChange: (nextState) => {
          setConnection(nextState);
        },
        onRoomNotFound: () => {
          setNotFound(true);
        },
        onUnauthorized: () => {
          setUnauthorized(true);
        },
      },
    });

    client.start();
    return () => {
      client.stop();
    };
  }, [applyRoomState, controlToken, roomId, tokenReady]);

  // Smooth local countdown mirror; only triggers React state update on visible
  // digits, phase, or 0.1% progress bar change to conserve mobile battery.
  useEffect(() => {
    let rafId = 0;
    const loop = () => {
      const state = snapshotRef.current;
      const clock = clockRef.current;
      if (state && clock) {
        const nextRemaining = computeRemainingMs(state, clock.nowServerMs());
        const nextKey = computeDisplayRenderKey(
          nextRemaining,
          state.durationMs,
          state.warningSeconds,
          state.overtimeEnabled,
        );
        if (nextKey !== lastRenderKeyRef.current) {
          lastRenderKeyRef.current = nextKey;
          setRemainingMs(nextRemaining);
        }
      }
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(
    () => () => {
      if (resetConfirmTimerRef.current !== null) {
        window.clearTimeout(resetConfirmTimerRef.current);
      }
    },
    [],
  );

  const executeCommand = useCallback(
    async (
      command: RoomCommandPayload,
      analyticsAction:
        | "start"
        | "pause"
        | "reset"
        | "adjust_time"
        | "message"
        | "set_duration"
        | "settings",
      analyticsDetail?: string,
    ) => {
      if (!controlToken) {
        return;
      }
      setBusyAction(command.type);
      setCommandError(null);
      try {
        const { data, requestStartPerfMs, responsePerfMs } = await sendSyncCommand(
          roomId,
          controlToken,
          command,
        );
        clockRef.current?.observe(
          data.serverNowMs,
          requestStartPerfMs,
          responsePerfMs,
        );
        applyRoomState(data.state, data.serverNowMs);
        setPresence(data.presence);

        if (!data.deduped) {
          const roomRef = await (roomRefPromiseRef.current ??
            computeSyncRoomRef(roomId));
          trackSyncEvent("sync_control_action", {
            ...(roomRef ? { syncRoomRef: roomRef } : {}),
            syncAction: analyticsAction,
            ...(analyticsDetail ? { syncActionDetail: analyticsDetail } : {}),
            syncDevice: detectClientEnvironment().deviceType,
          });
        }
      } catch (error) {
        if (error instanceof SyncApiError && error.status === 401) {
          setUnauthorized(true);
        } else if (error instanceof SyncApiError && error.status === 404) {
          setNotFound(true);
        } else {
          setCommandError("Connection hiccup. Tap again to retry.");
        }
      } finally {
        setBusyAction(null);
      }
    },
    [applyRoomState, controlToken, roomId],
  );

  const handleResetTap = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      if (resetConfirmTimerRef.current !== null) {
        window.clearTimeout(resetConfirmTimerRef.current);
      }
      resetConfirmTimerRef.current = window.setTimeout(() => {
        setConfirmReset(false);
      }, 3_000);
      return;
    }
    if (resetConfirmTimerRef.current !== null) {
      window.clearTimeout(resetConfirmTimerRef.current);
      resetConfirmTimerRef.current = null;
    }
    setConfirmReset(false);
    void executeCommand({ type: "reset", clearMessage: true }, "reset");
  };

  const handleSendCueSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = cueInput.trim();
    if (!trimmed) {
      return;
    }
    void executeCommand(
      { type: "set_message", text: trimmed, visible: true },
      "message",
      "send",
    );
    setCueInput("");
  };

  const handleQuickCue = (cue: string) => {
    void executeCommand(
      { type: "set_message", text: cue, visible: true },
      "message",
      "quick_cue",
    );
  };

  const handleClearCue = () => {
    void executeCommand(
      { type: "set_message", text: "", visible: false },
      "message",
      "clear",
    );
  };

  const handleApplyDuration = () => {
    const minutes = Number(durationMinutesDraft);
    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 1440) {
      return;
    }
    void executeCommand(
      {
        type: "set_duration",
        durationSeconds: Math.round(minutes) * 60,
        restart: true,
      },
      "set_duration",
    );
  };

  if (tokenReady && (!controlToken || unauthorized)) {
    return (
      <main className="flex min-h-screen w-full flex-col items-center justify-center bg-[#06070B] px-5 text-center text-foreground">
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">
          Time Overlay Remote
        </p>
        <h1 className="mt-3 text-xl font-semibold">Control access required</h1>
        <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
          This remote link is missing a valid control token in its URL fragment. Open the full Control link or scan the QR code again.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={`/sync/display/${encodeURIComponent(roomId)}`}>
            <Button variant="outline" className="rounded-none font-mono text-xs uppercase tracking-[0.18em]">
              Open Display Only
            </Button>
          </Link>
          <Link href="/stage-timer">
            <Button className="rounded-none font-mono text-xs uppercase tracking-[0.18em]">
              Create New Room
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="flex min-h-screen w-full flex-col items-center justify-center bg-[#06070B] px-5 text-center text-foreground">
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">
          Time Overlay Remote
        </p>
        <h1 className="mt-3 text-xl font-semibold">This timer room has expired</h1>
        <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
          Synced rooms stay active for 7 days after the last control action.
        </p>
        <Link href="/stage-timer" className="mt-6">
          <Button className="rounded-none font-mono text-xs uppercase tracking-[0.18em]">
            Create New Stage Timer
          </Button>
        </Link>
      </main>
    );
  }

  if (!snapshot) {
    return (
      <main className="flex min-h-screen w-full items-center justify-center bg-[#06070B] text-muted-foreground">
        <span className="font-mono text-xs uppercase tracking-[0.26em]">
          Syncing remote...
        </span>
      </main>
    );
  }

  const phase = getStageTimerPhase(
    remainingMs,
    snapshot.warningSeconds,
    snapshot.overtimeEnabled,
  );
  const formatted = formatStageCountdown(remainingMs);
  const progress = computeProgressRatio(remainingMs, snapshot.durationMs);
  const isRunning = snapshot.status === "running";
  const digitColor =
    phase === "overtime" || phase === "ended"
      ? "#FF3B30"
      : phase === "warning"
        ? "#FFB800"
        : "#F4F7FB";

  const connectionLabel =
    connection === "live"
      ? "Live"
      : connection === "offline"
        ? "Offline"
        : "Syncing";
  const connectionDotColor =
    connection === "live"
      ? "bg-[#00FF88]"
      : connection === "offline"
        ? "bg-[#FF3B30]"
        : "bg-[#FFB800]";

  return (
    <main className="min-h-screen w-full bg-[#06070B] px-3.5 py-3 text-foreground sm:px-6 sm:py-5">
      <div className="mx-auto flex w-full max-w-md flex-col gap-3">
        {/* Top status bar */}
        <header className="flex h-11 items-center justify-between gap-2 border border-border/80 bg-[#0E1017] px-3">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`size-2.5 rounded-full ${connectionDotColor}`}
            />
            <span
              data-testid="controller-connection-status"
              className="font-mono text-[11px] uppercase tracking-[0.2em] text-foreground"
            >
              {connectionLabel}
            </span>
          </div>

          <div
            data-testid="controller-display-count"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground"
          >
            <Monitor className="size-3.5 text-tertiary" />
            <span>
              {presence.displays === 1
                ? "1 display live"
                : `${presence.displays} displays live`}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="inline-flex h-7 items-center gap-1 border border-border/80 bg-background/70 px-2 font-mono text-[10px] uppercase tracking-[0.18em] text-foreground hover:border-primary"
          >
            <Link2 className="size-3" />
            Links
          </button>
        </header>

        {/* Mirror countdown card */}
        <section className="cyber-panel border border-border/80 bg-black px-4 py-4 text-center">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            <span>{snapshot.status}</span>
            <span>{formatWarningAlertLabel(snapshot.warningSeconds)}</span>
          </div>

          <div
            dir="ltr"
            data-testid="controller-mirror-digits"
            className="mt-1 font-mono text-6xl font-bold leading-none tracking-[-0.04em] tabular-nums sm:text-7xl"
            style={{ color: digitColor }}
          >
            {formatted}
          </div>

          <div
            aria-hidden="true"
            className="mt-3 h-1.5 w-full overflow-hidden bg-white/10"
          >
            <div
              className="h-full transition-[width,background-color] duration-150"
              style={{
                width: `${Math.round(progress * 1000) / 10}%`,
                backgroundColor:
                  phase === "overtime" || phase === "ended"
                    ? "#FF3B30"
                    : phase === "warning"
                      ? "#FFB800"
                      : "#00FF88",
              }}
            />
          </div>

          {/* Active stage cue preview */}
          <div className="mt-2.5 flex min-h-7 items-center justify-center">
            {snapshot.messageVisible && snapshot.message ? (
              <div
                data-testid="controller-active-cue"
                className="inline-flex max-w-full items-center gap-2 border border-tertiary/50 bg-tertiary/12 px-2.5 py-1 text-xs text-foreground"
              >
                <span className="truncate">{snapshot.message}</span>
                <button
                  type="button"
                  onClick={handleClearCue}
                  aria-label="Clear active cue"
                  className="shrink-0 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ) : (
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/60">
                No cue on screen
              </span>
            )}
          </div>
        </section>

        {/* Primary Play/Pause + Anti-accidental Reset */}
        <div className="grid grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)] gap-2.5">
          <button
            type="button"
            data-testid="controller-start-pause-btn"
            disabled={busyAction === "start" || busyAction === "pause"}
            onClick={() =>
              void executeCommand(
                { type: isRunning ? "pause" : "start" },
                isRunning ? "pause" : "start",
              )
            }
            className={`flex h-14 items-center justify-center gap-2.5 font-mono text-sm font-bold uppercase tracking-[0.2em] transition-colors active:scale-[0.99] ${
              isRunning
                ? "border border-[#FFB800] bg-[#FFB800] text-black hover:bg-[#ffc633]"
                : "border border-[#00FF88] bg-[#00FF88] text-black hover:bg-[#33ffa0]"
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="size-5 fill-current" />
                Pause
              </>
            ) : (
              <>
                <Play className="size-5 fill-current" />
                Start
              </>
            )}
          </button>

          <button
            type="button"
            data-testid="controller-reset-btn"
            disabled={busyAction === "reset"}
            onClick={handleResetTap}
            className={`flex h-14 flex-col items-center justify-center gap-0.5 border font-mono text-xs font-semibold uppercase tracking-[0.16em] transition-colors active:scale-[0.99] ${
              confirmReset
                ? "border-[#FFB800] bg-[#FFB800]/20 text-[#FFD166]"
                : "border-border/90 bg-[#12141E] text-foreground hover:border-foreground/50"
            }`}
          >
            <RotateCcw className="size-4" />
            <span>{confirmReset ? "Tap Again" : "Reset"}</span>
          </button>
        </div>

        {/* Live time adjust buttons */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { label: "-1m", delta: -60 },
              { label: "+1m", delta: 60 },
              { label: "+5m", delta: 300 },
            ] as const
          ).map((item) => (
            <button
              key={item.label}
              type="button"
              data-testid={`controller-adjust-${item.label}`}
              onClick={() =>
                void executeCommand(
                  { type: "adjust_time", deltaSeconds: item.delta },
                  "adjust_time",
                  item.label,
                )
              }
              className="flex h-12 items-center justify-center border border-border/85 bg-[#11131C] font-mono text-sm font-semibold text-foreground transition-colors hover:border-primary/70 hover:text-primary active:bg-primary/15"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Stage Cue Push Box */}
        <section className="border border-border/80 bg-[#0E1017] p-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              <MessageSquare className="size-3.5 text-tertiary" />
              Stage Cue Message
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">
              {Array.from(cueInput).length}/120
            </span>
          </div>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {(QUICK_CUES_BY_THEME[snapshot.theme] ?? QUICK_CUES_BY_THEME["stage-dark"]).map((cue) => (
              <button
                key={cue}
                type="button"
                onClick={() => handleQuickCue(cue)}
                className="h-8 border border-border/80 bg-background/80 px-2.5 text-xs text-foreground transition-colors hover:border-tertiary hover:text-tertiary active:bg-tertiary/15"
              >
                {cue}
              </button>
            ))}
          </div>

          <form onSubmit={handleSendCueSubmit} className="mt-2.5 flex gap-1.5">
            <input
              type="text"
              maxLength={120}
              value={cueInput}
              onChange={(e) => setCueInput(e.target.value)}
              placeholder="Type a stage cue..."
              aria-label="Stage cue message"
              data-testid="controller-cue-input"
              className="h-10 min-w-0 flex-1 rounded-none border border-border/80 bg-background px-3 text-sm text-foreground outline-none focus:border-tertiary"
            />
            <Button
              type="submit"
              size="sm"
              data-testid="controller-send-cue-btn"
              disabled={cueInput.trim().length === 0}
              className="h-10 shrink-0 gap-1.5 rounded-none px-3 font-mono text-[11px] uppercase tracking-[0.16em]"
            >
              <Send className="size-3.5" />
              Send
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              data-testid="controller-clear-cue-btn"
              onClick={handleClearCue}
              className="h-10 shrink-0 rounded-none px-2.5 font-mono text-[11px] uppercase tracking-[0.14em]"
            >
              Clear
            </Button>
          </form>
        </section>

        {commandError ? (
          <p role="alert" className="text-center text-xs text-destructive">
            {commandError}
          </p>
        ) : null}

        {/* Collapsible Room Settings */}
        <div className="border border-border/75 bg-[#0E1017]">
          <button
            type="button"
            onClick={() => setSettingsOpen((prev) => !prev)}
            className="flex h-10 w-full items-center justify-between px-3 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground"
          >
            <span className="inline-flex items-center gap-1.5">
              <SlidersHorizontal className="size-3.5" />
              Timer Settings
            </span>
            <ChevronDown
              className={`size-4 transition-transform ${settingsOpen ? "rotate-180" : ""}`}
            />
          </button>

          {settingsOpen ? (
            <div className="space-y-3 border-t border-border/70 p-3">
              <div className="flex items-end gap-2">
                <label className="flex-1 text-xs text-muted-foreground">
                  Set Duration (min)
                  <input
                    type="number"
                    min={1}
                    max={1440}
                    value={durationMinutesDraft}
                    onChange={(e) => setDurationMinutesDraft(e.target.value)}
                    className="mt-1 h-9 w-full rounded-none border border-border/80 bg-background px-2.5 text-sm text-foreground"
                  />
                </label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleApplyDuration}
                  className="h-9 rounded-none font-mono text-[10px] uppercase tracking-[0.18em]"
                >
                  Apply & Reset
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="text-xs text-muted-foreground">
                  Yellow Alert
                  <select
                    value={snapshot.warningSeconds}
                    onChange={(e) =>
                      void executeCommand(
                        {
                          type: "update_settings",
                          warningSeconds: Number(e.target.value),
                        },
                        "settings",
                      )
                    }
                    className="mt-1 h-9 w-full rounded-none border border-border/80 bg-background px-2 text-xs text-foreground"
                  >
                    {WARNING_OPTIONS.map((opt) => (
                      <option key={opt.seconds} value={opt.seconds}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex cursor-pointer items-center justify-between border border-border/80 bg-background px-2.5 text-xs text-foreground">
                  <span>Red Overtime</span>
                  <input
                    type="checkbox"
                    checked={snapshot.overtimeEnabled}
                    onChange={(e) =>
                      void executeCommand(
                        {
                          type: "update_settings",
                          overtimeEnabled: e.target.checked,
                        },
                        "settings",
                      )
                    }
                    className="size-4 accent-[#00FF88]"
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {STAGE_THEMES.map((themeId: StageThemeId) => {
                  const info = STAGE_THEME_PALETTES[themeId];
                  return (
                    <button
                      key={themeId}
                      type="button"
                      onClick={() =>
                        void executeCommand(
                          { type: "update_settings", theme: themeId },
                          "settings",
                        )
                      }
                      className={`inline-flex h-8 items-center gap-1.5 border px-2 font-mono text-[10px] uppercase ${
                        snapshot.theme === themeId
                          ? "border-primary bg-primary/15 text-primary"
                          : "border-border/80 bg-background text-muted-foreground"
                      }`}
                    >
                      <span
                        className="size-2 border border-white/30"
                        style={{ backgroundColor: info.swatch }}
                      />
                      {info.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {controlToken ? (
        <StageShareModal
          open={shareOpen}
          origin={origin}
          roomId={roomId}
          controlToken={controlToken}
          onClose={() => setShareOpen(false)}
          onCopyLink={(kind) => {
            void (roomRefPromiseRef.current ?? computeSyncRoomRef(roomId)).then(
              (roomRef) => {
                trackSyncEvent("sync_link_copied", {
                  ...(roomRef ? { syncRoomRef: roomRef } : {}),
                  syncLinkKind: kind,
                  syncSourcePage: "control",
                });
              },
            );
          }}
        />
      ) : null}
    </main>
  );
}
