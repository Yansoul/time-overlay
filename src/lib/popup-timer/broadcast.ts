import type { PopupTimerState } from "./types";

export const POPUP_BROADCAST_CHANNEL_NAME = "timeoverlay-popup-timer-v1";

export type PopupSyncMessage =
  | {
      type: "state_sync";
      channel: string;
      senderId: string;
      state: PopupTimerState;
    }
  | {
      type: "window_closed";
      channel: string;
      senderId: string;
    };

export function createPopupChannelId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  }
  return `ch_${Math.random().toString(36).slice(2, 12)}`;
}

export function openPopupBroadcastChannel(
  channelId: string,
  senderId: string,
  onMessage: (msg: PopupSyncMessage) => void,
): {
  postState: (state: PopupTimerState) => void;
  postClosed: () => void;
  close: () => void;
} {
  if (typeof BroadcastChannel === "undefined") {
    return {
      postState: () => undefined,
      postClosed: () => undefined,
      close: () => undefined,
    };
  }

  let bc: BroadcastChannel | null = null;
  try {
    bc = new BroadcastChannel(POPUP_BROADCAST_CHANNEL_NAME);
    bc.onmessage = (event: MessageEvent<unknown>) => {
      const data = event.data as PopupSyncMessage | undefined;
      if (
        !data ||
        typeof data !== "object" ||
        data.channel !== channelId ||
        data.senderId === senderId
      ) {
        return;
      }
      onMessage(data);
    };
  } catch {
    bc = null;
  }

  return {
    postState: (state) => {
      try {
        bc?.postMessage({
          type: "state_sync",
          channel: channelId,
          senderId,
          state,
        } satisfies PopupSyncMessage);
      } catch {
        // Ignore broadcast failures.
      }
    },
    postClosed: () => {
      try {
        bc?.postMessage({
          type: "window_closed",
          channel: channelId,
          senderId,
        } satisfies PopupSyncMessage);
      } catch {
        // Ignore broadcast failures.
      }
    },
    close: () => {
      try {
        bc?.close();
      } catch {
        // Ignore close failures.
      }
      bc = null;
    },
  };
}
