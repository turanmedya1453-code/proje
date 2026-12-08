"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { CONTENT_SYNC_CHANNEL, CONTENT_SYNC_STORAGE_KEY } from "@/lib/content-sync";

/**
 * Keeps any open public page synchronized in real time with admin changes
 * via BroadcastChannel, localStorage events, tab focus, and lightweight polling.
 */
export function LiveContentSync() {
  const router = useRouter();
  const lastVersionRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;

    const triggerRefresh = () => {
      if (!active) return;
      router.refresh();
    };

    const checkServerVersion = async (forceCheck = false) => {
      if (!active) return;
      if (document.visibilityState === "hidden" && !forceCheck) return;
      try {
        const res = await fetch("/api/public/sync", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { version?: string };
        if (!data.version) return;
        if (lastVersionRef.current === null) {
          lastVersionRef.current = data.version;
          return;
        }
        if (lastVersionRef.current !== data.version) {
          lastVersionRef.current = data.version;
          triggerRefresh();
        }
      } catch {
        // ignore transient network errors
      }
    };

    checkServerVersion(true);

    let bc: BroadcastChannel | null = null;
    try {
      if ("BroadcastChannel" in window) {
        bc = new BroadcastChannel(CONTENT_SYNC_CHANNEL);
        bc.onmessage = () => {
          lastVersionRef.current = null;
          triggerRefresh();
        };
      }
    } catch {
      bc = null;
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === CONTENT_SYNC_STORAGE_KEY) {
        lastVersionRef.current = null;
        triggerRefresh();
      }
    };

    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        checkServerVersion(true);
      }
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);

    const interval = window.setInterval(() => {
      checkServerVersion(false);
    }, 6000);

    return () => {
      active = false;
      bc?.close();
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
      window.clearInterval(interval);
    };
  }, [router]);

  return null;
}
