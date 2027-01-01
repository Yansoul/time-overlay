import type { TiktokLiveGuideAppLabels } from "@/content/tiktok-live-guide/types";
import type { TiktokLiveGuideLocale } from "@/lib/site";

export const tiktokLiveGuideAppLabels: Record<
  TiktokLiveGuideLocale,
  TiktokLiveGuideAppLabels
> = {
  en: {
    studio: {
      addSource: "Add source",
      link: "Link",
      customResolution: "Custom resolution",
      preview: "Preview",
      reload: "Reload",
      keepActive: "Always keep active",
      portrait: "Portrait",
      addScene: "Add scene",
      mobileView: "Mobile view",
      screenAdaptation: "Screen adaptation",
      fitToScreen: "Fit to screen",
      fillScreen: "Fill screen",
      phoneCamera: "Phone camera",
      countdown: "Countdown",
      countdownMode: "Countdown mode",
      extendable: "Extendable",
      sharePath: "+ > LIVE > LIVE Studio > Share camera",
    },
    obs: {
      settings: "Settings",
      video: "Video",
      baseResolution: "Base (Canvas) Resolution",
      outputResolution: "Output (Scaled) Resolution",
      stream: "Stream",
      custom: "Custom",
      sources: "Sources",
      browser: "Browser",
      width: "Width",
      height: "Height",
      refreshOnActive: "Refresh browser when scene becomes active",
    },
  },
};
