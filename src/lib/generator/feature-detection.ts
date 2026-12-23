import type { GeneratorSettings } from "@/lib/generator/types";
import type { ClientDeviceType } from "@/lib/analytics/environment";
import { PRO_MAX_DURATION_SECONDS } from "@/lib/pro/entitlements";
import {
  estimateMp4Bytes,
  MP4_IN_MEMORY_BUDGET_BYTES,
  MP4_MOBILE_MAX_FRAMES,
} from "@/lib/generator/encode/mp4-budget";
import {
  ALPHA_WEBM_VIDEO_MIME_TYPES,
  getPreferredAlphaWebmMimeType as selectAlphaWebmMimeType,
} from "@/lib/generator/export/webm-mime";
import { canEncodeVideo } from "mediabunny";

export type LocalExportSupport = {
  hasWorkerSupport: boolean | null;
  supportsPngSequence: boolean;
  supportsWebm: boolean | null;
  supportsWebmAudio: boolean | null;
  supportsVp9Alpha: boolean | null;
  supportsHevcAlpha: boolean | null;
  /**
   * Populated asynchronously by probeMp4ExportSupport; stays undefined while
   * the probe is in flight so mp4 is neither offered nor disabled yet.
   */
  supportsMp4?: boolean | null;
  /**
   * OPFS is present, so the worker can stream long MP4 exports to disk
   * instead of memory. Sync access handles only exist inside workers, so this
   * checks for the directory API; the worker still falls back if it fails.
   */
  supportsStreamingMp4?: boolean;
};

export type ExportAdvisory = {
  disabledFormats: GeneratorSettings["export"]["format"][];
  code:
    | "workerSupportError"
    | "webmUnavailableError"
    | "webmAudioUnavailableError"
    | "vp9AlphaUnavailableError"
    | "hevcAlphaUnavailableError"
    | "mobileExportLimitError"
    | "webmRealtimeWarning"
    | "heavyExportWarning"
    | "pngSequenceInfo"
    | "vp9AlphaInfo"
    | "hevcAlphaInfo"
    | null;
  severity: "info" | "warning" | "error" | null;
};

export const WEBM_MIME_TYPES = [
  "video/webm;codecs=vp9",
  "video/webm;codecs=vp8",
  "video/webm",
] as const;

/**
 * VP8 is preferred when we need alpha because Chromium's MediaRecorder pipeline
 * preserves the canvas alpha channel for VP8 but currently strips it for VP9.
 */
export const ALPHA_WEBM_MIME_TYPES = ALPHA_WEBM_VIDEO_MIME_TYPES;

const VP9_ALPHA_CODEC = "vp09.00.10.08";
const HEVC_ALPHA_CODEC = "hvc1.2.4.L120.B0";

export function getInitialLocalExportSupport(): LocalExportSupport {
  return {
    hasWorkerSupport: null,
    supportsPngSequence: true,
    supportsWebm: null,
    supportsWebmAudio: null,
    supportsVp9Alpha: null,
    supportsHevcAlpha: null,
  };
}

function detectMediaRecorderWebm() {
  try {
    return selectAlphaWebmMimeType(false) !== null;
  } catch {
    return false;
  }
}

/**
 * WebM export feeds canvas frames through `canvas.captureStream()`, which iOS
 * Safari and the WebKit-backed iOS Chrome do not implement even when
 * MediaRecorder reports a supported mime type. Probing it up front lets the
 * advisory disable WebM *before* the click, instead of letting the export throw
 * mid-run and surface as a silent export_failed.
 */
export function detectCanvasCaptureStream(): boolean {
  if (typeof document === "undefined") {
    return false;
  }
  try {
    const canvas = document.createElement("canvas");
    return typeof canvas.captureStream === "function";
  } catch {
    return false;
  }
}

async function detectAlphaCodec(codec: string) {
  if (typeof VideoEncoder === "undefined") {
    return false;
  }

  try {
    const result = await VideoEncoder.isConfigSupported({
      codec,
      width: 640,
      height: 360,
      bitrate: 1_000_000,
      framerate: 30,
      alpha: "keep",
    });
    return Boolean(result.supported);
  } catch {
    return false;
  }
}

export function detectOpfs(): boolean {
  try {
    return (
      typeof navigator !== "undefined" &&
      typeof navigator.storage?.getDirectory === "function"
    );
  } catch {
    return false;
  }
}

export function getLocalExportSupport(): LocalExportSupport {
  try {
    const hasWorkerSupport = typeof Worker !== "undefined";
    const supportsPngSequence =
      hasWorkerSupport &&
      typeof Blob !== "undefined" &&
      typeof URL !== "undefined";
    // Both a usable WebM mime type AND captureStream are required; either missing
    // means the WebM path cannot complete in this browser.
    const supportsWebm =
      detectMediaRecorderWebm() && detectCanvasCaptureStream();

    return {
      hasWorkerSupport,
      supportsPngSequence,
      supportsWebm,
      supportsWebmAudio:
        supportsWebm &&
        typeof AudioContext !== "undefined" &&
        typeof OfflineAudioContext !== "undefined" &&
        selectAlphaWebmMimeType(true) !== null,
      supportsVp9Alpha: null,
      supportsHevcAlpha: null,
      supportsStreamingMp4: hasWorkerSupport && detectOpfs(),
    };
  } catch {
    return {
      hasWorkerSupport: false,
      supportsPngSequence: false,
      supportsWebm: false,
      supportsWebmAudio: false,
      supportsVp9Alpha: null,
      supportsHevcAlpha: null,
      supportsStreamingMp4: false,
    };
  }
}

/**
 * Phone MP4 limits. Up to 300s keeps the original rules; longer timers need
 * either OPFS streaming or a scaled-down bitrate that still fits the
 * in-memory budget. Frames are capped separately to bound encode time.
 */
export function exceedsMobileMp4Limits(
  settings: GeneratorSettings,
  supportsStreamingMp4: boolean,
): boolean {
  const canvasPixels = settings.canvas.width * settings.canvas.height;
  const projectedFrames = settings.timer.durationSeconds * settings.export.fps;
  if (canvasPixels > 1920 * 1080 || projectedFrames > MP4_MOBILE_MAX_FRAMES) {
    return true;
  }
  if (settings.timer.durationSeconds <= 300) {
    return false;
  }
  if (supportsStreamingMp4) {
    return settings.timer.durationSeconds > PRO_MAX_DURATION_SECONDS;
  }
  return (
    estimateMp4Bytes({
      quality: settings.export.quality,
      durationSeconds: settings.timer.durationSeconds,
      hasAudio: settings.audio.variant !== "none",
    }) > MP4_IN_MEMORY_BUDGET_BYTES
  );
}

export async function probeAlphaExportSupport(): Promise<{
  supportsVp9Alpha: boolean;
  supportsHevcAlpha: boolean;
}> {
  const [supportsVp9Alpha, supportsHevcAlpha] = await Promise.all([
    detectAlphaCodec(VP9_ALPHA_CODEC),
    detectAlphaCodec(HEVC_ALPHA_CODEC),
  ]);

  return { supportsVp9Alpha, supportsHevcAlpha };
}

/**
 * MP4 export relies on the platform H.264 encoder. Probing at a common phone
 * resolution up front lets the advisory disable mp4 before the user commits to
 * an export that would otherwise fail mid-run.
 */
export async function probeMp4ExportSupport(): Promise<boolean> {
  try {
    return await canEncodeVideo("avc", { width: 1280, height: 720 });
  } catch {
    return false;
  }
}

let cachedLocalExportSupport: LocalExportSupport | null = null;
let warmLocalExportSupportPromise: Promise<LocalExportSupport> | null = null;

/**
 * Returns the browser capability snapshot resolved by `warmLocalExportSupport`,
 * or null if probes have not settled yet.
 */
export function getCachedLocalExportSupport(): LocalExportSupport | null {
  return cachedLocalExportSupport;
}

/**
 * Clears the cached probe snapshot (used in tests).
 */
export function resetLocalExportSupportCache(): void {
  cachedLocalExportSupport = null;
  warmLocalExportSupportPromise = null;
}

/**
 * Resolves sync and async browser codec probes (WebM, MP4 H.264, VP9/HEVC
 * alpha) before GeneratorShell mounts so ExportPanel renders its final format
 * list on frame 1 without post-mount option insertions that cause CLS.
 * Bounded by `timeoutMs` so a stalled VideoEncoder API never blocks mounting.
 */
export async function warmLocalExportSupport(
  timeoutMs = 150,
): Promise<LocalExportSupport> {
  if (cachedLocalExportSupport) {
    return cachedLocalExportSupport;
  }
  if (typeof window === "undefined") {
    return getInitialLocalExportSupport();
  }

  if (!warmLocalExportSupportPromise) {
    const base = getLocalExportSupport();
    warmLocalExportSupportPromise = Promise.all([
      probeAlphaExportSupport(),
      probeMp4ExportSupport(),
    ])
      .then(([alpha, supportsMp4]) => {
        const resolved: LocalExportSupport = {
          ...base,
          supportsVp9Alpha: alpha.supportsVp9Alpha,
          supportsHevcAlpha: alpha.supportsHevcAlpha,
          supportsMp4,
        };
        cachedLocalExportSupport = resolved;
        return resolved;
      })
      .catch(() => {
        warmLocalExportSupportPromise = null;
        return base;
      });
  }

  if (timeoutMs <= 0) {
    return warmLocalExportSupportPromise;
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<LocalExportSupport>((resolve) => {
    timer = setTimeout(() => {
      resolve(cachedLocalExportSupport ?? getLocalExportSupport());
    }, timeoutMs);
  });

  try {
    return await Promise.race([warmLocalExportSupportPromise, timeoutPromise]);
  } catch {
    return cachedLocalExportSupport ?? getLocalExportSupport();
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

export function getPreferredWebmMimeType() {
  if (
    typeof MediaRecorder === "undefined" ||
    typeof MediaRecorder.isTypeSupported !== "function"
  ) {
    return null;
  }

  try {
    return (
      WEBM_MIME_TYPES.find((mimeType) => {
        try {
          return MediaRecorder.isTypeSupported(mimeType);
        } catch {
          return false;
        }
      }) ?? null
    );
  } catch {
    return null;
  }
}

export function getPreferredAlphaWebmMimeType() {
  return selectAlphaWebmMimeType(false);
}

export function getExportAdvisory(
  settings: GeneratorSettings,
  support: LocalExportSupport,
  deviceType: ClientDeviceType = "desktop",
): ExportAdvisory {
  const disabledFormats: GeneratorSettings["export"]["format"][] = [];

  if (support.hasWorkerSupport === false) {
    disabledFormats.push(
      "mp4",
      "png-sequence",
      "webm-vp9-alpha",
      "mov-hevc-alpha",
      "gif",
    );
  }

  if (support.supportsWebm === false) {
    disabledFormats.push("webm");
  }
  if (support.supportsVp9Alpha === false) {
    disabledFormats.push("webm-vp9-alpha");
  }
  if (support.supportsHevcAlpha === false) {
    disabledFormats.push("mov-hevc-alpha");
  }
  if (support.supportsMp4 === false) {
    disabledFormats.push("mp4");
  }

  if (
    support.hasWorkerSupport === false &&
    settings.export.format !== "webm"
  ) {
    return {
      disabledFormats,
      code: "workerSupportError",
      severity: "error",
    };
  }

  if (settings.export.format === "webm" && support.supportsWebm === false) {
    return {
      disabledFormats,
      code: "webmUnavailableError",
      severity: "error",
    };
  }

  if (
    settings.export.format === "webm" &&
    settings.audio.variant !== "none" &&
    support.supportsWebmAudio === false
  ) {
    return {
      disabledFormats,
      code: "webmAudioUnavailableError",
      severity: "error",
    };
  }

  if (
    settings.export.format === "webm-vp9-alpha" &&
    support.supportsVp9Alpha === false
  ) {
    return {
      disabledFormats,
      code: "vp9AlphaUnavailableError",
      severity: "error",
    };
  }

  if (
    settings.export.format === "mov-hevc-alpha" &&
    support.supportsHevcAlpha === false
  ) {
    return {
      disabledFormats,
      code: "hevcAlphaUnavailableError",
      severity: "error",
    };
  }

  const canvasPixels = settings.canvas.width * settings.canvas.height;
  const projectedFrames = settings.timer.durationSeconds * settings.export.fps;
  const pixelFrames = canvasPixels * projectedFrames;
  const isMobileDevice = deviceType === "mobile" || deviceType === "tablet";

  if (isMobileDevice) {
    // PNG is no longer silently disabled on phones. The export flow shows one
    // advice step and then applies the real capability check; other formats
    // keep their existing hard limits.
    if (settings.export.format === "png-sequence") {
      return {
        disabledFormats,
        code: "pngSequenceInfo",
        severity: "info",
      };
    }
    if (settings.export.format === "mp4") {
      if (
        exceedsMobileMp4Limits(settings, support.supportsStreamingMp4 === true)
      ) {
        return {
          disabledFormats,
          code: "mobileExportLimitError",
          severity: "error",
        };
      }
    } else if (
      settings.timer.durationSeconds > 60 ||
      canvasPixels > 1920 * 1080 ||
      pixelFrames > 1_900_000_000
    ) {
      return {
        disabledFormats,
        code: "mobileExportLimitError",
        severity: "error",
      };
    }
  }

  if (
    deviceType === "desktop" &&
    settings.export.format === "webm" &&
    settings.timer.durationSeconds > 60
  ) {
    return {
      disabledFormats,
      code: "webmRealtimeWarning",
      severity: "warning",
    };
  }

  if (
    deviceType === "desktop" &&
    settings.export.format !== "png-sequence" &&
    (pixelFrames >= 4_000_000_000 || canvasPixels >= 4_000_000)
  ) {
    return {
      disabledFormats,
      code: "heavyExportWarning",
      severity: "warning",
    };
  }

  if (settings.export.format === "png-sequence") {
    return {
      disabledFormats,
      code: "pngSequenceInfo",
      severity: "info",
    };
  }

  if (settings.export.format === "webm-vp9-alpha") {
    return {
      disabledFormats,
      code: "vp9AlphaInfo",
      severity: "info",
    };
  }

  if (settings.export.format === "mov-hevc-alpha") {
    return {
      disabledFormats,
      code: "hevcAlphaInfo",
      severity: "info",
    };
  }

  return {
    disabledFormats,
    code: null,
    severity: null,
  };
}
