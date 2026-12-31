import { describe, expect, it } from "vitest";

import {
  createGeneratorSettings,
  GENERATOR_THEME_PRESETS,
} from "@/lib/generator/defaults";
import {
  drawExportFrame,
  getExportFrameCacheKey,
  SUBSECOND_ANIMATED_TEMPLATE_IDS,
} from "@/lib/generator/export/frame-drawer";
import { GENERATOR_TEMPLATES } from "@/lib/generator/templates";
import type {
  GeneratorSettings,
  TimerDirection,
  TimerDisplayFormat,
} from "@/lib/generator/types";

/**
 * Recording Canvas2D stub that captures every stateful property mutation and
 * drawing operation in exact invocation order. Two frames with identical
 * recorded draw logs produce identical pixels on a deterministic 2D canvas.
 */
function createRecordingContext() {
  const ops: unknown[] = [];
  const state: Record<string, unknown> = {};

  const recordProp = (prop: string) => ({
    get() {
      return state[prop];
    },
    set(value: unknown) {
      state[prop] = value;
      const recorded =
        value && typeof value === "object" && "__gradientId" in value
          ? (value as { __gradientId: string }).__gradientId
          : value;
      ops.push(["set", prop, recorded]);
    },
  });

  const makeGradient = (kind: string, args: unknown[]) => {
    const id = `${kind}:${args.join(",")}`;
    ops.push(["gradient", id]);
    return {
      __gradientId: id,
      addColorStop(offset: number, color: string) {
        ops.push(["colorStop", id, offset, color]);
      },
    };
  };

  const ctx: Record<string, unknown> = {
    measureText(text: string) {
      ops.push(["measureText", text, state.font]);
      return { width: text.length * 48 };
    },
    createLinearGradient: (...args: unknown[]) => makeGradient("linear", args),
    createRadialGradient: (...args: unknown[]) => makeGradient("radial", args),
  };

  for (const method of [
    "clearRect",
    "fillRect",
    "strokeRect",
    "fillText",
    "strokeText",
    "beginPath",
    "closePath",
    "moveTo",
    "lineTo",
    "quadraticCurveTo",
    "arc",
    "arcTo",
    "fill",
    "stroke",
    "save",
    "restore",
  ]) {
    ctx[method] = (...args: unknown[]) => {
      ops.push([method, ...args]);
    };
  }

  for (const prop of [
    "font",
    "fillStyle",
    "strokeStyle",
    "lineWidth",
    "shadowBlur",
    "shadowColor",
    "shadowOffsetX",
    "shadowOffsetY",
    "globalAlpha",
    "textAlign",
    "textBaseline",
    "globalCompositeOperation",
  ]) {
    Object.defineProperty(ctx, prop, recordProp(prop));
  }

  return {
    context: ctx as unknown as OffscreenCanvasRenderingContext2D,
    ops,
  };
}

function recordFrame(
  settings: GeneratorSettings,
  frameIndex: number,
  fps: number,
) {
  const { context, ops } = createRecordingContext();
  drawExportFrame({ context, settings, frameIndex, fps });
  return ops;
}

describe("PNG export frame cache key consistency across all templates", () => {
  it("produces 100% identical canvas draw operations whenever cache keys match across all 60 catalog templates", () => {
    const fps = 30;
    const intraSecondFrames = [0, 1, 15, 29];
    const nextSecondFrames = [30, 31, 45, 59];

    expect(GENERATOR_TEMPLATES.length).toBeGreaterThanOrEqual(60);

    for (const template of GENERATOR_TEMPLATES) {
      const settings = createGeneratorSettings(
        {
          templateId: template.id,
          timer: { durationSeconds: 30 },
          export: { format: "png-sequence", fps },
        },
        { isPro: true },
      );

      const firstKey = getExportFrameCacheKey(settings, 0, fps);
      if (SUBSECOND_ANIMATED_TEMPLATE_IDS.has(template.id)) {
        expect(firstKey, template.id).toBeNull();
        continue;
      }

      expect(firstKey, template.id).not.toBeNull();
      const firstOps = recordFrame(settings, 0, fps);

      for (const frameIndex of intraSecondFrames.slice(1)) {
        const key = getExportFrameCacheKey(settings, frameIndex, fps);
        expect(key, `${template.id} frame ${frameIndex}`).toBe(firstKey);
        expect(
          recordFrame(settings, frameIndex, fps),
          `${template.id} frame ${frameIndex} draw log`,
        ).toEqual(firstOps);
      }

      const secondKey = getExportFrameCacheKey(settings, 30, fps);
      expect(secondKey, `${template.id} second boundary`).not.toBe(firstKey);
      const secondOps = recordFrame(settings, 30, fps);
      expect(secondOps, `${template.id} second boundary draw log`).not.toEqual(
        firstOps,
      );

      for (const frameIndex of nextSecondFrames.slice(1)) {
        expect(getExportFrameCacheKey(settings, frameIndex, fps)).toBe(
          secondKey,
        );
        expect(recordFrame(settings, frameIndex, fps)).toEqual(secondOps);
      }
    }
  });

  it("stays consistent across all theme presets, directions, and display formats", () => {
    const fps = 30;
    const directions: TimerDirection[] = ["countdown", "countup"];
    const formats: TimerDisplayFormat[] = ["mm:ss", "hh:mm:ss", "ss"];

    for (const preset of GENERATOR_THEME_PRESETS) {
      for (const direction of directions) {
        for (const displayFormat of formats) {
          const settings = createGeneratorSettings(
            {
              themePresetId: preset.id,
              timer: {
                durationSeconds: 12,
                direction,
                displayFormat,
              },
              export: { format: "png-sequence", fps },
            },
            { isPro: true },
          );
          const key0 = getExportFrameCacheKey(settings, 0, fps);
          const key29 = getExportFrameCacheKey(settings, 29, fps);
          const key30 = getExportFrameCacheKey(settings, 30, fps);

          expect(key0).not.toBeNull();
          expect(key29).toBe(key0);
          expect(key30).not.toBe(key0);
          expect(recordFrame(settings, 29, fps)).toEqual(
            recordFrame(settings, 0, fps),
          );
          expect(recordFrame(settings, 30, fps)).not.toEqual(
            recordFrame(settings, 0, fps),
          );
        }
      }
    }
  });

  it("returns null for invalid fps or frameIndex values", () => {
    const settings = createGeneratorSettings();
    expect(getExportFrameCacheKey(settings, -1, 30)).toBeNull();
    expect(getExportFrameCacheKey(settings, 0, 0)).toBeNull();
    expect(getExportFrameCacheKey(settings, 0, -30)).toBeNull();
    expect(getExportFrameCacheKey(settings, Number.NaN, 30)).toBeNull();
    expect(getExportFrameCacheKey(settings, 0, Number.POSITIVE_INFINITY)).toBeNull();
  });
});
