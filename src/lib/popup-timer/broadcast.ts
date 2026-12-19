import type { PopupTimerState } from "./types";

export const POPUP_BROADCAST_CHANNEL_NAME = "timeoverlay-popup-timer-v1";

export type PopupSyncMessage =
  | {
      type: "hello";
      channel: string;
      senderId: string;
    }
  | {
      type: "state_sync";
      channel: string;
      senderId: string;
      state: PopupTimerState;
      fromMother?: boolean;
    }
  | {
      type: "completion_chime";
      channel: string;
      senderId: string;
    }
  | {
      type: "mother_closed";
      channel: string;
      senderId: string;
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
  postHello: () => void;
  postState: (state: PopupTimerState, fromMother?: boolean) => void;
  postCompletionChime: () => void;
  postMotherClosed: () => void;
  postClosed: () => void;
  close: () => void;
} {
  if (typeof BroadcastChannel === "undefined") {
    return {
      postHello: () => undefined,
      postState: () => undefined,
      postCompletionChime: () => undefined,
      postMotherClosed: () => undefined,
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

  const send = (msg: PopupSyncMessage) => {
    try {
      bc?.postMessage(msg);
    } catch {
      // Ignore broadcast failures.
    }
  };

  return {
    postHello: () =>
      send({ type: "hello", channel: channelId, senderId }),
    postState: (state, fromMother = false) =>
      send({
        type: "state_sync",
        channel: channelId,
        senderId,
        state,
        fromMother,
      }),
    postCompletionChime: () =>
      send({ type: "completion_chime", channel: channelId, senderId }),
    postMotherClosed: () =>
      send({ type: "mother_closed", channel: channelId, senderId }),
    postClosed: () =>
      send({ type: "window_closed", channel: channelId, senderId }),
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
