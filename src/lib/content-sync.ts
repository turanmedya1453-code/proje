"use client";

const CHANNEL_NAME = "turan_content_sync";
const STORAGE_KEY = "turan_sync_ts";

/**
 * Broadcasts an instant update signal across open browser tabs/windows
 * so public site views refresh immediately when admin edits content.
 */
export function notifyContentUpdated(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    // ignore storage errors
  }
  try {
    if ("BroadcastChannel" in window) {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage({ type: "UPDATED", at: Date.now() });
      ch.close();
    }
  } catch {
    // ignore BroadcastChannel errors
  }
}

export const CONTENT_SYNC_CHANNEL = CHANNEL_NAME;
export const CONTENT_SYNC_STORAGE_KEY = STORAGE_KEY;
