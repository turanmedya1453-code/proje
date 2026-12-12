"use client";

import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, Flame, Sparkles, Volume2, VolumeX, XCircle } from "lucide-react";
import type { FetihMission, FetihOption } from "@/lib/games/fetih-1453";

interface FetihCannonArenaProps {
  mission: FetihMission;
  selectedOption: FetihOption | null;
  onOutcomeResolved: (opt: FetihOption) => void;
}

interface TargetCoords {
  x: number;
  y: number;
}

interface EmberParticle {
  id: number;
  dx: number;
  dy: number;
  size: number;
  color: string;
}

const TARGET_POSITIONS: Record<FetihOption["id"], TargetCoords> = {
  A: { x: 22, y: 24 },
  B: { x: 50, y: 20 },
  C: { x: 78, y: 24 },
};

const CANNON_ORIGIN: TargetCoords = { x: 18, y: 80 };

function playCannonSound(kind: "fire" | "hit_good" | "hit_bad") {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    if (kind === "fire") {
      // Deep Şahi cannon boom + crackle noise
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.55);
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.62);

      const bufferSize = ctx.sampleRate * 0.45;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.12));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(520, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.35, now);
      nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
    } else if (kind === "hit_good") {
      const notes = [392, 523.25, 659.25];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.18, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.36);
      });
    } else {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.linearRampToValueAtTime(85, now + 0.35);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
    }

    window.setTimeout(() => {
      ctx.close().catch(() => undefined);
    }, 1000);
  } catch {
    // Ignore audio errors if blocked
  }
}

export function FetihCannonArena({
  mission,
  selectedOption,
  onOutcomeResolved,
}: FetihCannonArenaProps) {
  const [hoveredId, setHoveredId] = useState<FetihOption["id"]>("B");
  const [firingTarget, setFiringTarget] = useState<FetihOption | null>(null);
  const [ballPos, setBallPos] = useState<TargetCoords | null>(null);
  const [muzzleFlashKey, setMuzzleFlashKey] = useState(0);
  const [yaHakKey, setYaHakKey] = useState(0);
  const [impactInfo, setImpactInfo] = useState<{
    targetId: FetihOption["id"];
    x: number;
    y: number;
    isCorrect: boolean;
    embers: EmberParticle[];
  } | null>(null);
  const [shaking, setShaking] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const rafRef = useRef<number | null>(null);
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const targetRefs = useRef<Partial<Record<FetihOption["id"], HTMLButtonElement | null>>>({});

  useEffect(() => {
    setFiringTarget(null);
    setBallPos(null);
    setImpactInfo(null);
    setHoveredId("B");
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [mission.id]);

  const getTargetCoords = (id: FetihOption["id"]): TargetCoords => {
    const arenaEl = arenaRef.current;
    const btnEl = targetRefs.current[id];
    if (arenaEl && btnEl) {
      const aRect = arenaEl.getBoundingClientRect();
      const bRect = btnEl.getBoundingClientRect();
      if (aRect.width > 0 && aRect.height > 0) {
        return {
          x: ((bRect.left + bRect.width / 2 - aRect.left) / aRect.width) * 100,
          y: ((bRect.top + bRect.height / 2 - aRect.top) / aRect.height) * 100,
        };
      }
    }
    return TARGET_POSITIONS[id];
  };

  // Calculate cannon barrel rotation angle in degrees toward hovered or firing target
  const activeAimId = firingTarget?.id ?? selectedOption?.id ?? hoveredId;
  const aimPoint = TARGET_POSITIONS[activeAimId];
  const dx = aimPoint.x - CANNON_ORIGIN.x;
  const dy = aimPoint.y - CANNON_ORIGIN.y;
  const barrelAngleDeg = Math.atan2(dy, dx) * (180 / Math.PI);

  const handleAimFromPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (firingTarget || selectedOption || !arenaRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * 100;
    if (relX < 36) setHoveredId("A");
    else if (relX < 64) setHoveredId("B");
    else setHoveredId("C");
  };

  const fireAtOption = (opt: FetihOption) => {
    if (firingTarget || selectedOption) return;

    setHoveredId(opt.id);
    setFiringTarget(opt);
    setImpactInfo(null);
    setMuzzleFlashKey((k) => k + 1);
    setYaHakKey((k) => k + 1);

    if (soundEnabled) {
      playCannonSound("fire");
    }

    const start = CANNON_ORIGIN;
    const end = getTargetCoords(opt.id);
    const startTime = performance.now();
    const durationMs = 560;

    const animateShot = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      // Parabolic arc trajectory
      const arcLift = Math.sin(t * Math.PI) * 18;
      const curX = start.x + (end.x - start.x) * t;
      const curY = start.y + (end.y - start.y) * t - arcLift;
      setBallPos({ x: curX, y: curY });

      if (t < 1) {
        rafRef.current = requestAnimationFrame(animateShot);
        return;
      }

      // Impact hit!
      setBallPos(null);
      setShaking(true);
      window.setTimeout(() => setShaking(false), 380);

      const palette = opt.isCorrect
        ? ["#FDE047", "#F59E0B", "#FB923C", "#34D399"]
        : ["#FB923C", "#EF4444", "#F97316", "#94A3B8"];
      const embers: EmberParticle[] = Array.from({ length: 14 }, (_, idx) => {
        const angle = (idx / 14) * Math.PI * 2;
        const speed = 26 + ((idx * 17) % 34);
        return {
          id: idx,
          dx: Math.cos(angle) * speed,
          dy: Math.sin(angle) * speed,
          size: 5 + (idx % 5),
          color: palette[idx % palette.length],
        };
      });

      setImpactInfo({
        targetId: opt.id,
        x: end.x,
        y: end.y,
        isCorrect: opt.isCorrect,
        embers,
      });

      if (soundEnabled) {
        playCannonSound(opt.isCorrect ? "hit_good" : "hit_bad");
      }

      setFiringTarget(null);
      onOutcomeResolved(opt);
    };

    rafRef.current = requestAnimationFrame(animateShot);
  };

  return (
    <div className="space-y-4">
      {/* Live Battleground Stage */}
      <div
        ref={arenaRef}
        onPointerMove={handleAimFromPointer}
        className={`relative border-2 border-[#C5A15B]/70 bg-[#080A0E] overflow-hidden select-none ${
          shaking ? "turan-screen-shake" : ""
        }`}
      >
        {/* Historical Backdrop Image */}
        <img
          src={mission.imagePath}
          alt={mission.imageAlt}
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#090B0E]/80 via-[#160B10]/55 to-[#080A0E]/95" />

        {/* Sound & Aim Controls */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#0B090C]/90 border-b border-[#C5A15B]/30 text-[11px]">
          <div className="flex items-center gap-2 text-[#E7C679] font-semibold">
            <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>
              Nişan Al ve Ateş Et: Hedef burca tıklayın (Şahi Topu doğrudan ateşler!)
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#C5A15B]/40 text-[#D8BA7D] hover:bg-[#C5A15B]/15"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{soundEnabled ? "Top Sesi: Açık" : "Top Sesi: Kapalı"}</span>
          </button>
        </div>

        {/* Target Bastion Cards (A, B, C) positioned across the fortress battlements */}
        <div className="relative z-10 px-3 sm:px-6 pt-5 pb-32 sm:pb-40">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 items-stretch">
            {mission.options.map((opt) => {
              const isAimed = activeAimId === opt.id && !selectedOption;
              const isResolved = Boolean(selectedOption);
              const isThisTargetHit =
                selectedOption?.id === opt.id || firingTarget?.id === opt.id;

              let cardClasses =
                "bg-[#161217]/95 border-[#523F33] hover:border-[#E7C679] text-[#F5EFE2]";
              if (isAimed) {
                cardClasses =
                  "bg-[#241319]/95 border-[#E7C679] ring-2 ring-[#C5A15B]/50 shadow-xl shadow-[#C5A15B]/20 -translate-y-0.5";
              }
              if (isResolved) {
                if (opt.isCorrect) {
                  cardClasses =
                    "bg-emerald-950/90 border-emerald-400 text-emerald-50 shadow-lg shadow-emerald-900/40";
                } else if (selectedOption?.id === opt.id) {
                  cardClasses = "bg-red-950/90 border-red-400 text-red-100";
                } else {
                  cardClasses = "bg-[#110E12]/70 border-[#2A2326] text-[#8E8473] opacity-65";
                }
              }

              return (
                <button
                  key={opt.id}
                  ref={(el) => {
                    targetRefs.current[opt.id] = el;
                  }}
                  type="button"
                  disabled={Boolean(firingTarget || selectedOption)}
                  onMouseEnter={() => setHoveredId(opt.id)}
                  onFocus={() => setHoveredId(opt.id)}
                  onClick={() => fireAtOption(opt)}
                  className={`group relative text-left p-4 border-2 transition-all duration-200 flex flex-col justify-between gap-3 ${cardClasses}`}
                >
                  {/* Fortress Battlement Crown Top */}
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-serif font-bold border ${
                        isResolved && opt.isCorrect
                          ? "bg-emerald-500 text-[#090B0E] border-emerald-300"
                          : isResolved && isThisTargetHit && !opt.isCorrect
                            ? "bg-red-600 text-white border-red-300"
                            : "bg-[#6B1324] text-[#F7E7C4] border-[#C5A15B]"
                      }`}
                    >
                      HEDEF {opt.id}
                    </span>

                    {!isResolved ? (
                      <span
                        className={`text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 transition-opacity ${
                          isAimed
                            ? "bg-[#C5A15B] text-[#090B0E] opacity-100"
                            : "text-[#D8BA7D] opacity-75 group-hover:opacity-100"
                        }`}
                      >
                        🔥 ATEŞ ET
                      </span>
                    ) : opt.isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : isThisTargetHit ? (
                      <XCircle className="w-5 h-5 text-red-400" />
                    ) : null}
                  </div>

                  <div className="space-y-1.5">
                    <span className="block font-serif font-bold text-sm sm:text-base leading-snug">
                      {opt.title}
                    </span>
                    <span className="block text-xs opacity-80 leading-relaxed">
                      {opt.subtitle}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Stone Wall Battlements Silhouette Divider */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-20 sm:bottom-24 h-6 opacity-35 pointer-events-none"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, #4A392E 0 28px, transparent 28px 42px)",
          }}
        />

        {/* Animated Parabolic Cannonball + Fire Trail */}
        {ballPos && (
          <div
            aria-hidden="true"
            style={{ left: `${ballPos.x}%`, top: `${ballPos.y}%` }}
            className="absolute z-30 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          >
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-orange-500/45 blur-sm animate-ping absolute -inset-1" />
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#FDE047] via-[#EA580C] to-[#1E1B18] border border-[#FACC15] shadow-lg shadow-orange-500/80" />
            </div>
          </div>
        )}

        {/* Impact Fire Explosion & Spark Particles */}
        {impactInfo && (
          <div
            aria-hidden="true"
            style={{ left: `${impactInfo.x}%`, top: `${impactInfo.y}%` }}
            className="absolute z-30 pointer-events-none"
          >
            <div
              className={`w-24 h-24 -translate-x-1/2 -translate-y-1/2 rounded-full blur-md turan-muzzle-flash ${
                impactInfo.isCorrect ? "bg-amber-400/80" : "bg-red-500/75"
              }`}
            />
            {impactInfo.embers.map((em) => (
              <span
                key={em.id}
                style={{
                  width: em.size,
                  height: em.size,
                  backgroundColor: em.color,
                  transform: `translate(${em.dx}px, ${em.dy}px)`,
                }}
                className="absolute rounded-full opacity-90 transition-all duration-500"
              />
            ))}
          </div>
        )}

        {/* Floating Battle Cry: "YA HAK!" on every cannon shot */}
        {yaHakKey > 0 && (
          <div
            key={`yahak-${yaHakKey}`}
            style={{ left: "26%", bottom: "110px" }}
            className="absolute z-30 pointer-events-none turan-ya-hak"
          >
            <div className="px-4 py-1.5 bg-gradient-to-r from-[#7B1325] via-[#9E1C33] to-[#7B1325] border-2 border-[#FDE047] shadow-2xl shadow-amber-500/50">
              <span className="font-serif text-lg sm:text-2xl font-extrabold tracking-[0.2em] text-[#FEF08A] drop-shadow">
                YA HAK!
              </span>
            </div>
          </div>
        )}

        {/* Bottom Siege Artillery Platform: Sultan Camp Banner + Fatih's Bronze Sahi Cannon */}
        <div className="relative z-20 h-28 sm:h-32 bg-gradient-to-t from-[#050608] via-[#120D0E] to-transparent flex items-end justify-between px-4 sm:px-8 pb-3">
          {/* Interactive Sahi Cannon Graphic */}
          <div
            className={`relative flex items-end gap-4 ${
              muzzleFlashKey > 0 && firingTarget ? "turan-cannon-recoil" : ""
            }`}
          >
            <div className="relative w-36 h-24 sm:w-48 sm:h-28">
              <svg viewBox="0 0 220 130" className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="bronzeBarrel" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#E7C679" />
                    <stop offset="45%" stopColor="#9E7432" />
                    <stop offset="100%" stopColor="#463113" />
                  </linearGradient>
                  <linearGradient id="woodCarriage" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6D3F22" />
                    <stop offset="100%" stopColor="#351C0E" />
                  </linearGradient>
                </defs>

                {/* Rotating Bronze Barrel */}
                <g
                  style={{
                    transformOrigin: "62px 76px",
                    transform: `rotate(${Math.max(-82, Math.min(-24, barrelAngleDeg))}deg)`,
                    transition: "transform 180ms ease-out",
                  }}
                >
                  {/* Breech + Heavy Ringed Barrel */}
                  <circle cx="42" cy="76" r="11" fill="#5B3F16" stroke="#C5A15B" strokeWidth="2" />
                  <path
                    d="M46,61 L168,64 L168,88 L46,91 Z"
                    fill="url(#bronzeBarrel)"
                    stroke="#FDE68A"
                    strokeOpacity="0.6"
                    strokeWidth="1.5"
                  />
                  {/* Reinforcement Hoops */}
                  <rect x="75" y="60" width="7" height="32" fill="#5A3F18" stroke="#D8BA7D" strokeWidth="1" />
                  <rect x="115" y="61" width="7" height="30" fill="#5A3F18" stroke="#D8BA7D" strokeWidth="1" />
                  <rect x="158" y="62" width="12" height="28" rx="2" fill="#B78B3D" stroke="#FEF08A" strokeWidth="1.5" />

                  {/* Muzzle Fire Blast on Shot */}
                  {muzzleFlashKey > 0 && firingTarget && (
                    <g key={`flash-${muzzleFlashKey}`} className="turan-muzzle-flash" style={{ transformOrigin: "176px 76px" }}>
                      <ellipse cx="195" cy="76" rx="34" ry="18" fill="#F97316" opacity="0.9" />
                      <ellipse cx="188" cy="76" rx="22" ry="11" fill="#FEF08A" />
                    </g>
                  )}
                </g>

                {/* Heavy Timber Gun Carriage & Iron-Rimmed Wheel */}
                <path d="M22,102 L98,74 L112,92 L36,116 Z" fill="url(#woodCarriage)" stroke="#8B5E3C" strokeWidth="1.5" />
                <circle cx="88" cy="96" r="24" fill="#2A160B" stroke="#C5A15B" strokeWidth="3.5" />
                <circle cx="88" cy="96" r="6" fill="#C5A15B" />
                <line x1="88" y1="72" x2="88" y2="120" stroke="#78472A" strokeWidth="3" />
                <line x1="64" y1="96" x2="112" y2="96" stroke="#78472A" strokeWidth="3" />
                <line x1="71" y1="79" x2="105" y2="113" stroke="#78472A" strokeWidth="2.5" />
                <line x1="105" y1="79" x2="71" y2="113" stroke="#78472A" strokeWidth="2.5" />
              </svg>
            </div>

            <div className="hidden sm:block pb-2 space-y-0.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#6B1324] border border-[#C5A15B] text-[10px] uppercase tracking-widest text-[#FEF08A] font-bold">
                <Sparkles className="w-3 h-3" /> ŞAHİ TOPU BATARYASI
              </span>
              <p className="text-xs text-[#D8BA7D] font-serif">
                Sultan II. Mehmed’in Komutasında • Hedef {activeAimId} Kilitli
              </p>
            </div>
          </div>

          {/* Active Aim Indicator + Quick Fire Button */}
          {!selectedOption && (
            <button
              type="button"
              disabled={Boolean(firingTarget)}
              onClick={() => {
                const hovered = mission.options.find((o) => o.id === hoveredId) || mission.options[0];
                fireAtOption(hovered);
              }}
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-xs uppercase tracking-widest font-extrabold bg-gradient-to-r from-[#9A1B30] via-[#C5A15B] to-[#9A1B30] text-[#FFFBEB] border border-[#FDE047] hover:brightness-110 shadow-lg shadow-orange-600/30 shrink-0"
            >
              <Flame className="w-4 h-4 text-[#FEF08A]" />
              <span>Hedef {hoveredId}’ye Ateş Et!</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
