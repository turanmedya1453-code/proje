"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

function getOrCreateSessionKey(): string {
  try {
    const existing = window.sessionStorage.getItem("turan_visit_sk");
    if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) {
      return existing;
    }
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    const created = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    window.sessionStorage.setItem("turan_visit_sk", created);
    return created;
  } catch {
    return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
  }
}

export function VisitorTracker() {
  const pathname = usePathname() || "/";
  const stateRef = useRef<{
    sessionKey: string;
    visitId: string;
    pageViewId: string;
    lastFlushedAt: number;
  }>({
    sessionKey: "",
    visitId: "",
    pageViewId: "",
    lastFlushedAt: Date.now(),
  });

  useEffect(() => {
    if (
      pathname.startsWith("/admin") ||
      pathname.startsWith("/tm-sec-") ||
      pathname.startsWith("/api/")
    ) {
      return;
    }

    if (typeof navigator !== "undefined" && navigator.doNotTrack === "1") {
      return;
    }

    let cancelled = false;
    const sessionKey = getOrCreateSessionKey();
    stateRef.current.sessionKey = sessionKey;
    stateRef.current.lastFlushedAt = Date.now();

    const recordPageview = async () => {
      try {
        const res = await fetch("/api/public/analytics/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event: "pageview",
            sessionKey,
            path: pathname,
            pageTitle: typeof document !== "undefined" ? document.title : "",
            referrer: typeof document !== "undefined" ? document.referrer : "",
          }),
          keepalive: true,
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          tracked?: boolean;
          visitId?: string;
          pageViewId?: string;
        };
        if (data.tracked && data.visitId && data.pageViewId && !cancelled) {
          stateRef.current.visitId = data.visitId;
          stateRef.current.pageViewId = data.pageViewId;
          stateRef.current.lastFlushedAt = Date.now();
        }
      } catch {
        // Never break UX on analytics failure
      }
    };

    const flushDuration = (useBeacon = false) => {
      const { visitId, pageViewId, lastFlushedAt } = stateRef.current;
      if (!visitId || !pageViewId) return;
      const now = Date.now();
      const deltaSeconds = Math.min(45, Math.floor((now - lastFlushedAt) / 1000));
      if (deltaSeconds < 2) return;
      stateRef.current.lastFlushedAt = now;

      const payload = JSON.stringify({
        event: "heartbeat",
        sessionKey,
        visitId,
        pageViewId,
        deltaSeconds,
      });

      if (useBeacon && typeof navigator !== "undefined" && navigator.sendBeacon) {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/public/analytics/track", blob);
        return;
      }

      fetch("/api/public/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => undefined);
    };

    recordPageview();

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        flushDuration(false);
      }
    }, 15_000);

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flushDuration(true);
      } else {
        stateRef.current.lastFlushedAt = Date.now();
      }
    };

    const onPageHide = () => {
      flushDuration(true);
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageHide);
      flushDuration(true);
    };
  }, [pathname]);

  return null;
}
