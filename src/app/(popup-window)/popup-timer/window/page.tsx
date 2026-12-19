import type { Metadata } from "next";

import { StandaloneWindowTimer } from "@/components/popup-timer/standalone-window-timer";

export const metadata: Metadata = {
  title: "Pop Up Timer Window | Time Overlay",
  robots: { index: false, follow: false },
};

export default function PopupTimerWindowRoute() {
  return <StandaloneWindowTimer />;
}
