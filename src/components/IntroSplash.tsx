"use client";

import React, { useEffect, useState } from "react";

const INTRO_STORAGE_KEY = "turan_intro_seen";

export function IntroSplash() {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(INTRO_STORAGE_KEY) === "1") {
        document.documentElement.classList.remove("turan-intro-pending");
        return;
      }
      const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      if (reducedMotion) {
        window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
        document.documentElement.classList.remove("turan-intro-pending");
        return;
      }
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {
      document.documentElement.classList.remove("turan-intro-pending");
      return;
    }

    setVisible(true);
    document.documentElement.classList.remove("turan-intro-pending");

    const fadeTimer = window.setTimeout(() => {
      setExiting(true);
    }, 4500);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, 5000);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      role="presentation"
      aria-hidden="true"
      onClick={() => {
        setExiting(true);
        window.setTimeout(() => setVisible(false), 300);
      }}
      className={`fixed inset-0 z-[100] flex items-center justify-center px-6 bg-[#07101C] text-[#F1F5F9] select-none cursor-pointer transition-all duration-500 ease-out ${
        exiting ? "opacity-0 scale-[1.02] pointer-events-none" : "opacity-100 scale-100"
      }`}
    >
      {/* Subtle radial navy/teal/gold ambient glow */}
      <div
        className="turan-intro-aura pointer-events-none absolute w-[320px] h-[320px] sm:w-[460px] sm:h-[460px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(28,176,199,0.22) 0%, rgba(197,161,91,0.16) 45%, rgba(7,16,28,0) 75%)",
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center max-w-xl w-full">
        {/* Existing Logo with smooth entrance + light sweep */}
        <div className="relative overflow-hidden px-4 py-3">
          <img
            src="/brand/turan-logo-light.svg"
            alt="TURAN MEDYA"
            className="turan-intro-logo h-14 sm:h-20 w-auto mx-auto"
          />
          <div
            className="turan-intro-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 opacity-0"
            style={{
              background:
                "linear-gradient(105deg, transparent 0%, rgba(229,175,66,0.22) 45%, rgba(255,255,255,0.45) 50%, rgba(28,176,199,0.2) 55%, transparent 100%)",
            }}
          />
        </div>

        {/* Gold hairline divider */}
        <div
          className="turan-intro-line w-28 sm:w-36 h-[1.5px] my-5"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, #C5A15B 50%, transparent 100%)",
          }}
        />

        {/* Quote */}
        <blockquote className="turan-intro-quote font-serif text-xl sm:text-3xl font-semibold tracking-wide text-[#F5F2EA] leading-snug">
          İman varsa imkân vardır.
        </blockquote>

        {/* Attribution */}
        <p className="turan-intro-author mt-3 text-xs sm:text-sm uppercase tracking-[0.26em] text-[#D2AD64] font-semibold">
          Fatih Sultan Mehmet
        </p>
      </div>
    </div>
  );
}
