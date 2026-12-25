"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Lock,
  Monitor,
  ShieldAlert,
  Smartphone,
  Tv,
  X,
} from "lucide-react";

import { LocalQrCanvas } from "@/components/stage/local-qr-canvas";
import { Button } from "@/components/ui/button";
import { subathonTimerUiCopy } from "@/content/subathon-timer/en";
import {
  buildControlUrl,
  buildDisplayUrl,
  buildObsDisplayUrl,
  maskControlUrlForDisplay,
} from "@/lib/sync/api";

export type SubathonShareModalProps = {
  open: boolean;
  origin: string;
  roomId: string;
  controlToken: string;
  onClose: () => void;
  onCopyLink?: (kind: "obs_transparent" | "display" | "control") => void;
};

type CopyKind = "obs_transparent" | "display" | "control";

export function SubathonShareModal({
  open,
  origin,
  roomId,
  controlToken,
  onClose,
  onCopyLink,
}: SubathonShareModalProps) {
  const [copiedKind, setCopiedKind] = useState<CopyKind | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, open]);

  useEffect(
    () => () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    },
    [],
  );

  if (!open) {
    return null;
  }

  const obsUrl = buildObsDisplayUrl(origin, roomId);
  const displayUrl = buildDisplayUrl(origin, roomId);
  const controlUrl = buildControlUrl(origin, roomId, controlToken);
  const maskedControlUrl = maskControlUrlForDisplay(origin, roomId);

  const handleCopy = async (kind: CopyKind, targetUrl: string) => {
    setCopyError(null);
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("clipboard_unavailable");
      }
      await navigator.clipboard.writeText(targetUrl);
      setCopiedKind(kind);
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = window.setTimeout(() => {
        setCopiedKind(null);
      }, 2200);
      onCopyLink?.(kind);
    } catch {
      setCopyError("Clipboard access was blocked. Use Open Remote or try again.");
    }
  };

  const handleOpenObsPreview = () => {
    window.open(obsUrl, "_blank", "noopener,noreferrer");
  };

  // Opens real controlUrl strictly via JS event handler so controlToken never
  // enters an <a href> attribute in the Clarity-observed DOM.
  const handleOpenControl = () => {
    window.open(controlUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={subathonTimerUiCopy.shareTitle}
      data-testid="subathon-share-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 p-3 backdrop-blur-sm sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="cyber-panel cyber-chamfer relative flex max-h-[90dvh] w-full max-w-3xl flex-col border border-primary/50">
        <button
          type="button"
          onClick={onClose}
          aria-label={subathonTimerUiCopy.closeModalLabel}
          className="absolute top-3.5 right-3.5 z-10 flex size-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="size-4" />
        </button>

        <div className="min-h-0 overflow-y-auto p-5 sm:p-6">
          <div className="pr-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">
              {subathonTimerUiCopy.previewBadge}
            </p>
            <h2 className="mt-1 text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-xl">
              {subathonTimerUiCopy.shareTitle}
            </h2>
            <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm">
              {subathonTimerUiCopy.shareSubtitle}
            </p>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_204px] md:items-start">
            <div className="flex min-w-0 flex-col gap-3">
              {/* 1. Primary Card: OBS Transparent Browser Source Link */}
              <div className="border border-tertiary/55 bg-tertiary/5 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-tertiary">
                    <Tv className="size-3.5" />
                    {subathonTimerUiCopy.obsLinkLabel}
                  </span>
                </div>
                <div className="mt-2 flex gap-1.5">
                  <input
                    readOnly
                    dir="ltr"
                    data-clarity-mask="true"
                    data-testid="subathon-obs-url-input"
                    aria-label={subathonTimerUiCopy.obsLinkLabel}
                    value={obsUrl}
                    onFocus={(e) => e.currentTarget.select()}
                    className="h-9 min-w-0 flex-1 rounded-none border border-border/80 bg-background px-2.5 font-mono text-[11px] text-foreground outline-none focus:border-tertiary"
                  />
                  <Button
                    type="button"
                    size="sm"
                    data-testid="copy-subathon-obs-btn"
                    onClick={() => handleCopy("obs_transparent", obsUrl)}
                    className="h-9 shrink-0 gap-1 rounded-none px-2.5 font-mono text-[10px] uppercase tracking-[0.16em]"
                  >
                    {copiedKind === "obs_transparent" ? (
                      <>
                        <Check className="size-3.5" />
                        {subathonTimerUiCopy.copiedButton}
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" />
                        {subathonTimerUiCopy.copyObsButton}
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleOpenObsPreview}
                    className="h-9 shrink-0 gap-1 rounded-none px-2.5 font-mono text-[10px] uppercase tracking-[0.16em]"
                  >
                    <ExternalLink className="size-3.5" />
                    {subathonTimerUiCopy.openPreviewButton}
                  </Button>
                </div>
                <p className="mt-1.5 text-[11px] leading-4 text-muted-foreground">
                  {subathonTimerUiCopy.obsLinkHint}
                </p>

                {/* Secondary solid display link */}
                <div className="mt-2 flex items-center justify-between gap-2 border-t border-border/50 pt-2">
                  <span className="inline-flex items-center gap-1.5 truncate font-mono text-[10px] text-muted-foreground">
                    <Monitor className="size-3 shrink-0" />
                    {subathonTimerUiCopy.fullscreenLinkLabel}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopy("display", displayUrl)}
                    className="h-7 shrink-0 gap-1 rounded-none px-2 font-mono text-[10px] uppercase tracking-[0.14em]"
                  >
                    {copiedKind === "display" ? (
                      <>
                        <Check className="size-3 text-primary" />
                        {subathonTimerUiCopy.copiedButton}
                      </>
                    ) : (
                      <>
                        <Copy className="size-3" />
                        {subathonTimerUiCopy.copyButton}
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* 2. Private Moderator Control Link (masked in DOM for Clarity safety) */}
              <div className="border border-primary/50 bg-primary/5 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-primary">
                    <Lock className="size-3.5" />
                    {subathonTimerUiCopy.modLinkLabel}
                  </span>
                </div>
                <div className="mt-2 flex gap-1.5">
                  <div
                    data-clarity-mask="true"
                    data-testid="masked-subathon-control-url"
                    dir="ltr"
                    className="flex h-9 min-w-0 flex-1 items-center truncate border border-border/80 bg-background px-2.5 font-mono text-[11px] text-foreground/90 select-none"
                  >
                    {maskedControlUrl}
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    data-testid="copy-subathon-control-btn"
                    onClick={() => handleCopy("control", controlUrl)}
                    className="h-9 shrink-0 gap-1 rounded-none px-2.5 font-mono text-[10px] uppercase tracking-[0.16em]"
                  >
                    {copiedKind === "control" ? (
                      <>
                        <Check className="size-3.5 text-primary" />
                        {subathonTimerUiCopy.copiedButton}
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" />
                        {subathonTimerUiCopy.copyModButton}
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    data-testid="open-subathon-control-btn"
                    onClick={handleOpenControl}
                    className="h-9 shrink-0 gap-1 rounded-none px-2.5 font-mono text-[10px] uppercase tracking-[0.16em]"
                  >
                    <Smartphone className="size-3.5" />
                    {subathonTimerUiCopy.openModButton}
                  </Button>
                </div>
                <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-4 text-[#FFD166]">
                  <ShieldAlert className="mt-0.5 size-3.5 shrink-0" />
                  <span>{subathonTimerUiCopy.modPrivacyWarning}</span>
                </p>
              </div>

              {copyError ? (
                <p role="alert" className="text-xs text-destructive">
                  {copyError}
                </p>
              ) : null}
            </div>

            {/* Right column: Local QR Code for Mod Phone Control */}
            <div className="flex flex-col items-center justify-center border border-border/80 bg-background/75 p-3 text-center">
              <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-foreground">
                {subathonTimerUiCopy.qrHeading}
              </p>
              <LocalQrCanvas value={controlUrl} size={160} />
              <p className="mt-2 text-[11px] leading-4 text-muted-foreground">
                {subathonTimerUiCopy.qrSubnote}
              </p>
            </div>
          </div>

          <p className="mt-3 border-t border-border/60 pt-2.5 text-xs text-muted-foreground">
            {subathonTimerUiCopy.saveLinksNotice}
          </p>
        </div>
      </div>
    </div>
  );
}
