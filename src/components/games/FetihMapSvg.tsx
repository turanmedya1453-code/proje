"use client";

import React from "react";
import type { MapFocusNode } from "@/lib/games/fetih-1453";

interface FetihMapSvgProps {
  activeFocus: MapFocusNode;
  completedMissionIds: number[];
}

export function FetihMapSvg({ activeFocus, completedMissionIds }: FetihMapSvgProps) {
  const rumeliBuilt =
    completedMissionIds.includes(2) ||
    activeFocus === "rumeli-hisari" ||
    activeFocus === "siege-cannons" ||
    activeFocus === "golden-horn" ||
    activeFocus === "grand-assault";

  const cannonsActive =
    completedMissionIds.includes(3) ||
    activeFocus === "siege-cannons" ||
    activeFocus === "golden-horn" ||
    activeFocus === "grand-assault";

  const goldenHornActive =
    completedMissionIds.includes(4) ||
    activeFocus === "golden-horn" ||
    activeFocus === "grand-assault";

  const assaultActive = completedMissionIds.includes(5) || activeFocus === "grand-assault";

  return (
    <div className="relative w-full overflow-hidden border border-[#C5A15B]/50 bg-[#0B0E14] shadow-inner">
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#120A0E] border-b border-[#C5A15B]/30 text-[10px] uppercase tracking-[0.22em] text-[#D8BA7D]">
        <span>1453 Stratejik Sefer Haritası</span>
        <span className="text-[#C5A15B]">Konstantiniyye • Boğaziçi</span>
      </div>

      <svg
        viewBox="0 0 640 340"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="1453 İstanbul, Boğaziçi, Rumeli Hisarı ve Haliç Stratejik Haritası"
      >
        <defs>
          <radialGradient id="seaGrad" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="#13293D" />
            <stop offset="100%" stopColor="#08131E" />
          </radialGradient>
          <linearGradient id="landGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2B2118" />
            <stop offset="100%" stopColor="#19130E" />
          </linearGradient>
          <linearGradient id="cityGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B1D24" />
            <stop offset="100%" stopColor="#231015" />
          </linearGradient>
          <filter id="goldGlow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Sea Backdrop */}
        <rect width="640" height="340" fill="url(#seaGrad)" />

        {/* Subtle Nautical Grid */}
        <g stroke="#C5A15B" strokeOpacity="0.08" strokeWidth="1">
          <line x1="0" y1="85" x2="640" y2="85" />
          <line x1="0" y1="170" x2="640" y2="170" />
          <line x1="0" y1="255" x2="640" y2="255" />
          <line x1="160" y1="0" x2="160" y2="340" />
          <line x1="320" y1="0" x2="320" y2="340" />
          <line x1="480" y1="0" x2="480" y2="340" />
        </g>

        {/* European Side (Rumeli / Trakya) */}
        <path
          d="M0,0 L355,0 C340,55 365,105 342,155 C328,185 338,205 322,222 L280,220 C248,202 225,212 200,226 L185,248 L150,265 L0,295 Z"
          fill="url(#landGrad)"
          stroke="#C5A15B"
          strokeOpacity="0.4"
          strokeWidth="1.4"
        />

        {/* Historical Peninsula (Byzantine Walled City) */}
        <path
          d="M172,228 C215,214 275,218 320,234 C332,248 318,266 286,274 C236,286 190,280 156,274 Z"
          fill="url(#cityGrad)"
          stroke="#C5A15B"
          strokeWidth="2"
        />

        {/* Anatolian Side */}
        <path
          d="M415,0 L640,0 L640,340 L435,340 C425,285 398,258 386,220 C376,182 396,138 388,92 C382,52 398,25 415,0 Z"
          fill="url(#landGrad)"
          stroke="#C5A15B"
          strokeOpacity="0.4"
          strokeWidth="1.4"
        />

        {/* Sea Labels */}
        <text x="368" y="32" fill="#7FA7C7" fontSize="10" letterSpacing="2" textAnchor="middle" opacity="0.8">
          KARADENİZ
        </text>
        <text x="366" y="160" fill="#7FA7C7" fontSize="9" letterSpacing="3" textAnchor="middle" transform="rotate(-82 366 160)" opacity="0.75">
          BOĞAZİÇİ
        </text>
        <text x="330" y="318" fill="#7FA7C7" fontSize="11" letterSpacing="3" textAnchor="middle" opacity="0.8">
          MARMARA DENİZİ
        </text>

        {/* Territory Labels */}
        <text x="95" y="55" fill="#D8BA7D" fontSize="11" fontWeight="bold" letterSpacing="2" opacity="0.7">
          RUMELİ (TRAKYA)
        </text>
        <text x="515" y="130" fill="#D8BA7D" fontSize="11" fontWeight="bold" letterSpacing="2" textAnchor="middle" opacity="0.7">
          ANADOLU
        </text>

        {/* Golden Horn Chain */}
        <line
          x1="318"
          y1="230"
          x2="335"
          y2="210"
          stroke={goldenHornActive ? "#E63946" : "#C5A15B"}
          strokeWidth="2.5"
          strokeDasharray="4 3"
        />
        <text x="275" y="206" fill="#D8BA7D" fontSize="9" textAnchor="middle">
          Haliç Zinciri
        </text>

        {/* Theodosian Land Walls */}
        <line
          x1="158"
          y1="274"
          x2="174"
          y2="228"
          stroke={cannonsActive ? "#EF4444" : "#F5E6C4"}
          strokeWidth={cannonsActive ? "4" : "3"}
          strokeDasharray="6 3"
        />

        {/* Rumeli Hisari & Anadolu Hisari Strait Lock */}
        <g opacity={rumeliBuilt ? 1 : 0.45}>
          <line
            x1="348"
            y1="108"
            x2="387"
            y2="112"
            stroke="#EF4444"
            strokeWidth={activeFocus === "rumeli-hisari" ? "2.8" : "1.6"}
            strokeDasharray="4 3"
          />
          <rect x="336" y="100" width="14" height="14" fill="#8A1C32" stroke="#C5A15B" strokeWidth="1.5" />
          <text x="326" y="95" fill="#F5E6C4" fontSize="9.5" textAnchor="end" fontWeight="600">
            Rumeli Hisarı
          </text>
          <rect x="387" y="104" width="12" height="12" fill="#475569" stroke="#C5A15B" strokeWidth="1.2" />
          <text x="405" y="114" fill="#CBD5E1" fontSize="9">
            Anadolu Hisarı
          </text>
        </g>

        {/* Sahi Siege Cannons (Edirne -> Land Walls) */}
        <g opacity={cannonsActive ? 1 : 0.35}>
          <path
            d="M42,165 Q95,195 152,248"
            fill="none"
            stroke="#C5A15B"
            strokeWidth={activeFocus === "siege-cannons" ? "2.6" : "1.5"}
            strokeDasharray="5 4"
          />
          <circle cx="140" cy="245" r="6" fill="#C5A15B" />
          <text x="86" y="160" fill="#F5E6C4" fontSize="9.5" fontWeight="600">
            Edirne • Şahi Topları
          </text>
        </g>

        {/* Overland Fleet Route (Tophane -> Kasimpasa -> Golden Horn) */}
        <g opacity={goldenHornActive ? 1 : 0.3}>
          <path
            d="M342,190 C328,176 292,178 272,216"
            fill="none"
            stroke="#22D3EE"
            strokeWidth={activeFocus === "golden-horn" ? "3" : "1.8"}
            strokeDasharray="5 3"
            filter={activeFocus === "golden-horn" ? "url(#goldGlow)" : undefined}
          />
          <circle cx="272" cy="216" r="4.5" fill="#22D3EE" />
          <text x="278" y="168" fill="#67E8F9" fontSize="9.5" fontWeight="600">
            Karadan Haliç’e İniş (70 Gemi)
          </text>
        </g>

        {/* City Label */}
        <text x="242" y="253" fill="#F5E6C4" fontSize="12" fontWeight="bold" letterSpacing="1.5" textAnchor="middle">
          KONSTANTİNİYYE
        </text>

        {/* Active Focus Beacon */}
        {activeFocus === "constantinople" && (
          <circle cx="242" cy="250" r="22" fill="none" stroke="#C5A15B" strokeWidth="2" opacity="0.85">
            <animate attributeName="r" values="14;28;14" dur="2.2s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.9;0.2;0.9" dur="2.2s" repeatCount="indefinite" />
          </circle>
        )}
        {activeFocus === "rumeli-hisari" && (
          <circle cx="343" cy="107" r="18" fill="none" stroke="#EF4444" strokeWidth="2.2">
            <animate attributeName="r" values="12;24;12" dur="2s" repeatCount="indefinite" />
          </circle>
        )}
        {activeFocus === "siege-cannons" && (
          <circle cx="158" cy="248" r="18" fill="none" stroke="#C5A15B" strokeWidth="2.2">
            <animate attributeName="r" values="12;25;12" dur="2s" repeatCount="indefinite" />
          </circle>
        )}
        {assaultActive && (
          <g>
            <line x1="125" y1="250" x2="178" y2="250" stroke="#F59E0B" strokeWidth="3" />
            <line x1="255" y1="210" x2="255" y2="232" stroke="#22D3EE" strokeWidth="2.5" />
          </g>
        )}
      </svg>
    </div>
  );
}
