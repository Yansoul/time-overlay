const ROOM_REF_PREFIX = "timeoverlay-sync-ref-v1:";

/**
 * Deterministic, irreversible 16-char lowercase hex identifier for joining
 * PVUV sync funnel events without ever exposing the real roomId.
 */
export async function computeSyncRoomRef(roomId: string): Promise<string | null> {
  if (!roomId || typeof crypto === "undefined" || !crypto.subtle) {
    return null;
  }
  try {
    const data = new TextEncoder().encode(`${ROOM_REF_PREFIX}${roomId}`);
    const digest = await crypto.subtle.digest("SHA-256", data);
    const bytes = new Uint8Array(digest);
    let hex = "";
    for (let i = 0; i < 8; i += 1) {
      hex += bytes[i].toString(16).padStart(2, "0");
    }
    return hex;
  } catch {
    return null;
  }
}
