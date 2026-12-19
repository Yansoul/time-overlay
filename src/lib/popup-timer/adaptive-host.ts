import { detectClientEnvironment } from "@/lib/analytics/environment";
import { computePopupSnapshot } from "./engine";
import { resolvePopupThemeColors } from "./themes";
import type {
  PopupDisplaySnapshot,
  PopupRenderMode,
  PopupTimerState,
} from "./types";

export type DocumentPipApi = {
  requestWindow: (options?: {
    width?: number;
    height?: number;
    disallowReturnToOpener?: boolean;
  }) => Promise<Window>;
  readonly window?: Window | null;
};

export type WindowWithDocumentPip = Window & {
  documentPictureInPicture?: DocumentPipApi;
};

export type WebKitPipVideoElement = HTMLVideoElement & {
  webkitSupportsPresentationMode?: (mode: string) => boolean;
  webkitSetPresentationMode?: (mode: string) => void;
  webkitPresentationMode?: string;
};

export type PopupCapabilities = {
  isMobile: boolean;
  supportsDocumentPip: boolean;
  supportsVideoPip: boolean;
  supportsWebkitVideoPip: boolean;
  supportsCanvasStream: boolean;
};

export type PopupEnvProbe = {
  userAgent?: string;
  isCoarseMobileViewport?: boolean;
  hasDocumentPip?: boolean;
  hasStandardVideoPip?: boolean;
  hasWebkitVideoPip?: boolean;
  hasCanvasCaptureStream?: boolean;
};

export function probePopupCapabilities(
  probe?: PopupEnvProbe,
): PopupCapabilities {
  if (probe) {
    const env = probe.userAgent
      ? {
          isMobile:
            /Mobi|iPhone|iPod|iPad|Android/i.test(probe.userAgent) ||
            Boolean(probe.isCoarseMobileViewport),
        }
      : { isMobile: Boolean(probe.isCoarseMobileViewport) };

    const supportsCanvasStream = Boolean(probe.hasCanvasCaptureStream);
    const supportsWebkitVideoPip =
      supportsCanvasStream && Boolean(probe.hasWebkitVideoPip);
    const supportsVideoPip =
      supportsCanvasStream &&
      (Boolean(probe.hasStandardVideoPip) || Boolean(probe.hasWebkitVideoPip));

    return {
      isMobile: env.isMobile,
      supportsDocumentPip: Boolean(probe.hasDocumentPip),
      supportsVideoPip,
      supportsWebkitVideoPip,
      supportsCanvasStream,
    };
  }

  if (typeof window === "undefined" || typeof document === "undefined") {
    return {
      isMobile: false,
      supportsDocumentPip: false,
      supportsVideoPip: false,
      supportsWebkitVideoPip: false,
      supportsCanvasStream: false,
    };
  }

  const clientEnv = detectClientEnvironment();
  const uaMobile =
    typeof navigator !== "undefined" &&
    typeof navigator.userAgent === "string" &&
    /Mobi|iPhone|iPod|iPad|Android/i.test(navigator.userAgent);
  const coarseMobile =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(max-width: 768px) and (pointer: coarse)").matches;
  const isMobile =
    clientEnv.deviceType === "mobile" ||
    clientEnv.deviceType === "tablet" ||
    uaMobile ||
    coarseMobile;

  const win = window as WindowWithDocumentPip;
  const supportsDocumentPip =
    "documentPictureInPicture" in window &&
    typeof win.documentPictureInPicture?.requestWindow === "function";

  const supportsCanvasStream =
    typeof HTMLCanvasElement !== "undefined" &&
    typeof HTMLCanvasElement.prototype.captureStream === "function";

  const videoProto =
    typeof HTMLVideoElement !== "undefined"
      ? (HTMLVideoElement.prototype as WebKitPipVideoElement)
      : null;

  const supportsStandardVideoPip =
    Boolean(document.pictureInPictureEnabled) &&
    typeof videoProto?.requestPictureInPicture === "function";

  const supportsWebkitVideoPip =
    typeof videoProto?.webkitSetPresentationMode === "function";

  return {
    isMobile,
    supportsDocumentPip,
    supportsVideoPip:
      supportsCanvasStream &&
      (supportsStandardVideoPip || supportsWebkitVideoPip),
    supportsWebkitVideoPip: supportsCanvasStream && supportsWebkitVideoPip,
    supportsCanvasStream,
  };
}

export function selectPopupRenderMode(
  capabilities: PopupCapabilities,
  options: { preferIndependentWindow?: boolean } = {},
): PopupRenderMode {
  if (options.preferIndependentWindow) {
    return "window_open";
  }
  if (capabilities.isMobile) {
    return "mobile_fullscreen";
  }
  if (capabilities.supportsDocumentPip) {
    return "doc_pip";
  }
  if (capabilities.supportsVideoPip) {
    return "video_pip";
  }
  return "window_open";
}

export function resolveFallbackRenderMode(
  failedMode: PopupRenderMode,
  capabilities: PopupCapabilities,
): PopupRenderMode {
  if (failedMode === "doc_pip") {
    return capabilities.supportsVideoPip ? "video_pip" : "window_open";
  }
  if (failedMode === "video_pip") {
    return capabilities.isMobile ? "mobile_fullscreen" : "window_open";
  }
  return "window_open";
}

export type HeartbeatHandle = {
  start: () => void;
  stop: () => void;
  isUsingWorker: () => boolean;
};

const WORKER_HEARTBEAT_SOURCE = [
  "let timerId = null;",
  "self.onmessage = function(e) {",
  "  const msg = e.data;",
  "  if (msg && msg.type === 'start') {",
  "    if (timerId !== null) clearInterval(timerId);",
  "    const interval = typeof msg.intervalMs === 'number' ? msg.intervalMs : 220;",
  "    timerId = setInterval(function() { self.postMessage('tick'); }, interval);",
  "  } else if (msg && msg.type === 'stop') {",
  "    if (timerId !== null) { clearInterval(timerId); timerId = null; }",
  "  }",
  "};",
].join("\n");

/**
 * Drives periodic ticks via an inline Blob Web Worker so backgrounded tabs
 * (both Safari Video PiP and Chromium Document PiP) never stall when
 * requestAnimationFrame or main-thread timers are throttled.
 */
export function createHeartbeatScheduler(
  onTick: () => void,
  intervalMs = 220,
  deps: {
    WorkerCtor?: typeof Worker;
    BlobCtor?: typeof Blob;
    createObjectURL?: typeof URL.createObjectURL;
    revokeObjectURL?: typeof URL.revokeObjectURL;
    setIntervalFn?: typeof setInterval;
    clearIntervalFn?: typeof clearInterval;
  } = {},
): HeartbeatHandle {
  const WorkerCtor =
    deps.WorkerCtor ?? (typeof Worker !== "undefined" ? Worker : undefined);
  const BlobCtor =
    deps.BlobCtor ?? (typeof Blob !== "undefined" ? Blob : undefined);
  const createObjectURL =
    deps.createObjectURL ??
    (typeof URL !== "undefined" && typeof URL.createObjectURL === "function"
      ? URL.createObjectURL.bind(URL)
      : undefined);
  const revokeObjectURL =
    deps.revokeObjectURL ??
    (typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function"
      ? URL.revokeObjectURL.bind(URL)
      : undefined);
  const setIntervalFn =
    deps.setIntervalFn ??
    (typeof globalThis !== "undefined"
      ? globalThis.setInterval.bind(globalThis)
      : undefined);
  const clearIntervalFn =
    deps.clearIntervalFn ??
    (typeof globalThis !== "undefined"
      ? globalThis.clearInterval.bind(globalThis)
      : undefined);

  let worker: Worker | null = null;
  let workerUrl: string | null = null;
  let fallbackId: ReturnType<typeof setInterval> | null = null;
  let running = false;

  const stop = () => {
    running = false;
    if (worker) {
      try {
        worker.postMessage({ type: "stop" });
      } catch {
        // Ignore postMessage errors during teardown.
      }
      worker.terminate();
      worker = null;
    }
    if (workerUrl && revokeObjectURL) {
      try {
        revokeObjectURL(workerUrl);
      } catch {
        // Ignore revoke errors.
      }
      workerUrl = null;
    }
    if (fallbackId !== null && clearIntervalFn) {
      clearIntervalFn(fallbackId);
      fallbackId = null;
    }
  };

  const start = () => {
    if (running) {
      return;
    }
    running = true;

    if (WorkerCtor && BlobCtor && createObjectURL) {
      try {
        const blob = new BlobCtor([WORKER_HEARTBEAT_SOURCE], {
          type: "application/javascript",
        });
        workerUrl = createObjectURL(blob);
        worker = new WorkerCtor(workerUrl);
        worker.onmessage = () => {
          if (running) {
            onTick();
          }
        };
        worker.onerror = () => {
          stop();
          if (setIntervalFn) {
            running = true;
            fallbackId = setIntervalFn(() => {
              if (running) {
                onTick();
              }
            }, intervalMs);
          }
        };
        worker.postMessage({ type: "start", intervalMs });
        return;
      } catch {
        stop();
        running = true;
      }
    }

    if (setIntervalFn) {
      fallbackId = setIntervalFn(() => {
        if (running) {
          onTick();
        }
      }, intervalMs);
    }
  };

  return {
    start,
    stop,
    isUsingWorker: () => worker !== null,
  };
}

export const VIDEO_PIP_CANVAS_WIDTH = 720;
export const VIDEO_PIP_CANVAS_HEIGHT = 360;

export function renderPopupTimerCanvas(
  ctx: CanvasRenderingContext2D,
  state: PopupTimerState,
  snapshot: PopupDisplaySnapshot,
  statusLabel: string,
): void {
  const width = ctx.canvas.width || VIDEO_PIP_CANVAS_WIDTH;
  const height = ctx.canvas.height || VIDEO_PIP_CANVAS_HEIGHT;
  const palette = resolvePopupThemeColors(state.theme, snapshot.phase);

  ctx.save();
  ctx.direction = "ltr";

  // Background fill
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle surface frame
  ctx.strokeStyle = snapshot.isPulsing ? palette.pulseColor : palette.border;
  ctx.lineWidth = snapshot.isPulsing ? 8 : 2;
  ctx.strokeRect(
    snapshot.isPulsing ? 4 : 1,
    snapshot.isPulsing ? 4 : 1,
    width - (snapshot.isPulsing ? 8 : 2),
    height - (snapshot.isPulsing ? 8 : 2),
  );

  // Subtle top label
  const topText = (state.label?.trim() || statusLabel).toUpperCase();
  ctx.fillStyle = palette.mutedText;
  ctx.font = `600 22px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(topText.slice(0, 36), width / 2, 54);

  // Primary digits (auto-fit font size for MM:SS vs HH:MM:SS / +HH:MM:SS)
  const digitCount = snapshot.formatted.length;
  const baseFontSize = digitCount >= 8 ? 112 : digitCount >= 6 ? 136 : 156;
  ctx.fillStyle = palette.text;
  ctx.font = `700 ${baseFontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(snapshot.formatted, width / 2, height * 0.53);

  // Bottom progress rail
  const barHeight = 14;
  const barY = height - barHeight;
  ctx.fillStyle = palette.progressTrack;
  ctx.fillRect(0, barY, width, barHeight);

  const fillWidth = Math.max(
    0,
    Math.min(width, Math.round(width * snapshot.progress)),
  );
  ctx.fillStyle = palette.progressFill;
  ctx.fillRect(0, barY, fillWidth, barHeight);

  ctx.restore();
}

export type MediaSessionBindings = {
  updatePlaybackState: (status: PopupTimerState["status"]) => void;
  updateTitle: (title: string) => void;
  cleanup: () => void;
};

export function bindPopupMediaSession(
  handlers: {
    onPlay: () => void;
    onPause: () => void;
  },
  initialTitle: string,
  nav: Pick<Navigator, "mediaSession"> | undefined = typeof navigator !==
  "undefined"
    ? navigator
    : undefined,
): MediaSessionBindings {
  const mediaSession = nav?.mediaSession;
  if (!mediaSession) {
    return {
      updatePlaybackState: () => undefined,
      updateTitle: () => undefined,
      cleanup: () => undefined,
    };
  }

  const applyMetadata = (title: string) => {
    try {
      if (typeof MediaMetadata !== "undefined") {
        mediaSession.metadata = new MediaMetadata({
          title,
          artist: "Time Overlay",
          album: "Floating Timer",
        });
      }
    } catch {
      // Ignore unsupported MediaMetadata implementations.
    }
  };

  applyMetadata(initialTitle);
  try {
    mediaSession.setActionHandler("play", handlers.onPlay);
    mediaSession.setActionHandler("pause", handlers.onPause);
  } catch {
    // Ignore partial MediaSession implementations.
  }

  return {
    updatePlaybackState: (status) => {
      try {
        mediaSession.playbackState =
          status === "running" ? "playing" : "paused";
      } catch {
        // Ignore playbackState write failures.
      }
    },
    updateTitle: applyMetadata,
    cleanup: () => {
      try {
        mediaSession.setActionHandler("play", null);
        mediaSession.setActionHandler("pause", null);
        mediaSession.playbackState = "none";
      } catch {
        // Ignore cleanup failures.
      }
    },
  };
}

export type VideoPipRig = {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  video: WebKitPipVideoElement;
  stream: MediaStream;
};

export type PrewarmedVideoPipRig = {
  prepare: () => boolean;
  isReady: () => boolean;
  getRig: () => VideoPipRig | null;
  dispose: () => void;
};

function createHiddenPipVideoElement(): WebKitPipVideoElement {
  const video = document.createElement("video") as WebKitPipVideoElement;
  video.muted = true;
  video.playsInline = true;
  video.autoplay = true;
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.setAttribute("aria-hidden", "true");
  video.style.position = "fixed";
  video.style.width = "1px";
  video.style.height = "1px";
  video.style.opacity = "0.001";
  video.style.pointerEvents = "none";
  video.style.left = "-9999px";
  video.style.top = "-9999px";
  document.body.appendChild(video);
  return video;
}

/**
 * Pre-warms a hidden 2x Canvas + MediaStream + `<video muted playsinline>` rig
 * so WebKit desktop/iOS Safari already has `loadedmetadata` (`readyState >= 1`)
 * when the user clicks Pop Out and `webkitSetPresentationMode('picture-in-picture')`
 * executes synchronously inside the user activation stack.
 */
export function createPrewarmedVideoPipRig(): PrewarmedVideoPipRig {
  let rig: VideoPipRig | null = null;
  let disposed = false;

  const prepare = (): boolean => {
    if (disposed || typeof document === "undefined") {
      return false;
    }
    if (rig) {
      if (rig.video.paused) {
        void rig.video.play().catch(() => undefined);
      }
      return true;
    }
    if (
      typeof HTMLCanvasElement === "undefined" ||
      typeof HTMLCanvasElement.prototype.captureStream !== "function"
    ) {
      return false;
    }

    const canvas = document.createElement("canvas");
    canvas.width = VIDEO_PIP_CANVAS_WIDTH;
    canvas.height = VIDEO_PIP_CANVAS_HEIGHT;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return false;
    }

    // Paint an initial non-blank frame so WebKit decodes a valid video track.
    ctx.fillStyle = "#090B11";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let stream: MediaStream | null = null;
    try {
      stream = canvas.captureStream(5);
    } catch {
      return false;
    }
    if (!stream) {
      return false;
    }

    const video = createHiddenPipVideoElement();
    video.srcObject = stream;
    void video.play().catch(() => undefined);
    rig = { canvas, ctx, video, stream };
    return true;
  };

  const dispose = () => {
    disposed = true;
    if (!rig) {
      return;
    }
    const active = rig;
    rig = null;
    for (const track of active.stream.getTracks()) {
      try {
        track.stop();
      } catch {
        // Ignore stop errors.
      }
    }
    active.video.srcObject = null;
    active.video.remove();
  };

  return {
    prepare,
    isReady: () => Boolean(rig && rig.video.readyState >= 1),
    getRig: () => rig,
    dispose,
  };
}

/**
 * Verifies that WebKit actually entered `picture-in-picture` presentation mode
 * within `timeoutMs` (default 700ms). WebKit silently no-ops instead of throwing
 * when the video element is not ready or user activation was lost.
 */
export function verifyWebkitPipEntry(
  video: WebKitPipVideoElement,
  timeoutMs = 700,
): Promise<boolean> {
  if (video.webkitPresentationMode === "picture-in-picture") {
    return Promise.resolve(true);
  }
  return new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) {
        return;
      }
      settled = true;
      video.removeEventListener("webkitpresentationmodechanged", onChange);
      globalThis.clearTimeout(timerId);
      resolve(ok);
    };
    const onChange = () => {
      if (video.webkitPresentationMode === "picture-in-picture") {
        finish(true);
      }
    };
    video.addEventListener("webkitpresentationmodechanged", onChange);
    const timerId = globalThis.setTimeout(() => {
      finish(video.webkitPresentationMode === "picture-in-picture");
    }, timeoutMs);
  });
}

export type VideoPipSession = {
  redraw: () => void;
  close: () => Promise<void>;
};

export type StartVideoPipOptions = {
  getState: () => PopupTimerState;
  getStatusLabel: (
    state: PopupTimerState,
    snapshot: PopupDisplaySnapshot,
  ) => string;
  onMediaPlay: () => void;
  onMediaPause: () => void;
  onTick?: (nowMs: number) => void;
  onClose: () => void;
  preferWebkitSync?: boolean;
  prewarmed?: PrewarmedVideoPipRig | null;
  webkitVerifyTimeoutMs?: number;
};

/**
 * Starts Tier 2 / Tier 4 Video PiP (2x HiDPI Canvas -> captureStream ->
 * <video muted playsinline> -> native Video PiP) with Blob Worker heartbeat,
 * prewarmed rig reuse, WebKit entry confirmation, and MediaSession controls.
 */
export async function startVideoPipSession(
  options: StartVideoPipOptions,
): Promise<VideoPipSession> {
  let ownedRig = false;
  let rig = options.prewarmed?.getRig() ?? null;

  if (!rig) {
    const canvas = document.createElement("canvas");
    canvas.width = VIDEO_PIP_CANVAS_WIDTH;
    canvas.height = VIDEO_PIP_CANVAS_HEIGHT;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("video_pip_canvas_unavailable");
    }

    const initialState = options.getState();
    const initialSnapshot = computePopupSnapshot(initialState, Date.now());
    renderPopupTimerCanvas(
      ctx,
      initialState,
      initialSnapshot,
      options.getStatusLabel(initialState, initialSnapshot),
    );

    const stream =
      typeof canvas.captureStream === "function"
        ? canvas.captureStream(5)
        : null;
    if (!stream) {
      throw new Error("video_pip_stream_unavailable");
    }

    const video = createHiddenPipVideoElement();
    video.srcObject = stream;
    rig = { canvas, ctx, video, stream };
    ownedRig = true;
  }

  const { ctx, video, stream } = rig;

  let closed = false;

  const redraw = () => {
    if (closed) {
      return;
    }
    const now = Date.now();
    options.onTick?.(now);
    const state = options.getState();
    const snapshot = computePopupSnapshot(state, now);
    renderPopupTimerCanvas(
      ctx,
      state,
      snapshot,
      options.getStatusLabel(state, snapshot),
    );
    mediaSession.updatePlaybackState(state.status);
  };

  const mediaSession = bindPopupMediaSession(
    {
      onPlay: () => {
        options.onMediaPlay();
        redraw();
      },
      onPause: () => {
        options.onMediaPause();
        redraw();
      },
    },
    "Pop Up Timer",
  );

  // Paint current timer frame BEFORE entering PiP so the first frame is crisp.
  const initialState = options.getState();
  const initialSnapshot = computePopupSnapshot(initialState, Date.now());
  renderPopupTimerCanvas(
    ctx,
    initialState,
    initialSnapshot,
    options.getStatusLabel(initialState, initialSnapshot),
  );
  mediaSession.updatePlaybackState(initialState.status);

  const heartbeat = createHeartbeatScheduler(() => {
    redraw();
  }, 220);

  const cleanup = (notifyClose: boolean) => {
    if (closed) {
      return;
    }
    closed = true;
    heartbeat.stop();
    mediaSession.cleanup();
    video.removeEventListener("leavepictureinpicture", handleLeavePip);
    video.removeEventListener(
      "webkitpresentationmodechanged",
      handleWebkitModeChange,
    );
    if (ownedRig) {
      for (const track of stream.getTracks()) {
        track.stop();
      }
      video.srcObject = null;
      video.remove();
    }
    if (notifyClose) {
      options.onClose();
    }
  };

  const handleLeavePip = () => {
    cleanup(true);
  };

  const handleWebkitModeChange = () => {
    if (video.webkitPresentationMode !== "picture-in-picture") {
      cleanup(true);
    }
  };

  try {
    const canWebkitPip =
      typeof video.webkitSetPresentationMode === "function" &&
      (typeof video.webkitSupportsPresentationMode !== "function" ||
        video.webkitSupportsPresentationMode("picture-in-picture"));

    if (
      canWebkitPip &&
      (options.preferWebkitSync || !document.pictureInPictureEnabled)
    ) {
      // Keep webkitSetPresentationMode inside the synchronous user gesture stack.
      if (video.paused) {
        void video.play().catch(() => undefined);
      }
      video.webkitSetPresentationMode!("picture-in-picture");

      const entered = await verifyWebkitPipEntry(
        video,
        options.webkitVerifyTimeoutMs ?? 700,
      );
      if (!entered) {
        // Explicitly reset to inline so slow devices cannot pop a delayed ghost
        // PiP after we already fell back to another tier.
        try {
          video.webkitSetPresentationMode?.("inline");
        } catch {
          // Ignore inline reset errors.
        }
        throw new Error("video_pip_entry_unconfirmed");
      }
    } else {
      if (video.paused) {
        await video.play();
      }
      if (typeof video.requestPictureInPicture === "function") {
        await video.requestPictureInPicture();
      } else if (canWebkitPip) {
        video.webkitSetPresentationMode!("picture-in-picture");
        const entered = await verifyWebkitPipEntry(
          video,
          options.webkitVerifyTimeoutMs ?? 700,
        );
        if (!entered) {
          try {
            video.webkitSetPresentationMode?.("inline");
          } catch {
            // Ignore inline reset errors.
          }
          throw new Error("video_pip_entry_unconfirmed");
        }
      } else {
        throw new Error("video_pip_not_supported");
      }
    }
  } catch (err) {
    cleanup(false);
    throw err;
  }

  video.addEventListener("leavepictureinpicture", handleLeavePip);
  video.addEventListener(
    "webkitpresentationmodechanged",
    handleWebkitModeChange,
  );
  heartbeat.start();

  return {
    redraw,
    close: async () => {
      if (closed) {
        return;
      }
      try {
        if (
          document.pictureInPictureElement === video &&
          typeof document.exitPictureInPicture === "function"
        ) {
          await document.exitPictureInPicture();
        } else if (
          typeof video.webkitSetPresentationMode === "function" &&
          video.webkitPresentationMode === "picture-in-picture"
        ) {
          video.webkitSetPresentationMode("inline");
        }
      } catch {
        // Ignore exit failures during forced teardown.
      }
      cleanup(true);
    },
  };
}

/**
 * Copies styles and typography classes into a Document Picture-in-Picture
 * window cleanly (no iframes).
 */
export function copyStylesToPipDocument(
  sourceDoc: Document,
  targetDoc: Document,
): void {
  targetDoc.documentElement.className = sourceDoc.documentElement.className;
  targetDoc.documentElement.lang = sourceDoc.documentElement.lang || "en";
  targetDoc.documentElement.dir = sourceDoc.documentElement.dir || "ltr";
  targetDoc.title = "Pop Up Timer | Time Overlay";

  for (const sheet of Array.from(sourceDoc.styleSheets)) {
    try {
      const cssRules = Array.from(sheet.cssRules)
        .map((rule) => rule.cssText)
        .join("\n");
      const style = targetDoc.createElement("style");
      style.textContent = cssRules;
      targetDoc.head.appendChild(style);
    } catch {
      if (sheet.href) {
        const link = targetDoc.createElement("link");
        link.rel = "stylesheet";
        link.type = "text/css";
        link.href = sheet.href;
        targetDoc.head.appendChild(link);
      }
    }
  }

  const baseStyle = targetDoc.createElement("style");
  baseStyle.textContent = [
    "html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; }",
    "body { background: #090B11; }",
  ].join("\n");
  targetDoc.head.appendChild(baseStyle);
}

/**
 * Attaches a gentle beforeunload prompt ONLY while a mother-tab-dependent
 * floating PiP session is active. Always call the returned disposer on PiP
 * close or component unmount.
 */
export function attachBeforeUnloadGuard(
  target:
    | Pick<Window, "addEventListener" | "removeEventListener">
    | undefined = typeof window !== "undefined" ? window : undefined,
): () => void {
  if (!target) {
    return () => undefined;
  }
  const handler = (event: BeforeUnloadEvent) => {
    event.preventDefault();
    event.returnValue = "";
  };
  target.addEventListener("beforeunload", handler);
  let detached = false;
  return () => {
    if (detached) {
      return;
    }
    detached = true;
    target.removeEventListener("beforeunload", handler);
  };
}

export function openIndependentPopupWindow(
  url: string,
  windowName = "timeoverlay_popup_timer",
  target: Pick<Window, "open"> | undefined = typeof window !== "undefined"
    ? window
    : undefined,
): Window | null {
  if (!target) {
    return null;
  }
  const features = [
    "popup=yes",
    "width=380",
    "height=210",
    "resizable=yes",
    "menubar=no",
    "toolbar=no",
    "location=no",
    "status=no",
  ].join(",");
  return target.open(url, windowName, features);
}
