"use client";

import { useEffect, useRef } from "react";
import { encode } from "uqr";

type LocalQrCanvasProps = {
  value: string;
  size?: number;
  label?: string;
};

/**
 * Renders a QR code strictly client-side onto a high-DPI <canvas> using uqr.
 * Never makes external network requests and carries data-clarity-mask="true"
 * so session replay cannot capture the encoded controlToken pixels or DOM path.
 */
export function LocalQrCanvas({
  value,
  size = 168,
  label = "QR code for remote control link",
}: LocalQrCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !value) {
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    const qr = encode(value, { ecc: "M", border: 2 });
    const modules = qr.data;
    const count = modules.length;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const pixelSize = Math.round(size * dpr);

    canvas.width = pixelSize;
    canvas.height = pixelSize;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, pixelSize, pixelSize);

    const cell = pixelSize / count;
    ctx.fillStyle = "#06070B";
    for (let row = 0; row < count; row += 1) {
      const rowData = modules[row];
      for (let col = 0; col < count; col += 1) {
        if (rowData[col]) {
          const x = Math.floor(col * cell);
          const y = Math.floor(row * cell);
          const w = Math.ceil((col + 1) * cell) - x;
          const h = Math.ceil((row + 1) * cell) - y;
          ctx.fillRect(x, y, w, h);
        }
      }
    }
  }, [size, value]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      data-clarity-mask="true"
      data-testid="control-qr-canvas"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="block border border-border/80 bg-white"
    />
  );
}
