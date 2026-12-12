"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Compass,
  Crown,
  Flame,
  MapPin,
  RotateCcw,
  ScrollText,
  ShieldAlert,
  Sparkles,
  Swords,
  Trophy,
  XCircle,
} from "lucide-react";
import {
  evaluateChapterScore,
  FETIH_CHAPTER_1,
  type FetihOption,
  type MissionOutcomeRecord,
} from "@/lib/games/fetih-1453";
import { FetihMapSvg } from "./FetihMapSvg";

type GamePhase = "intro" | "mission" | "summary";

export function Fetih1453Game() {
  const [phase, setPhase] = useState<GamePhase>("intro");
  const [missionIdx, setMissionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<FetihOption | null>(null);
  const [outcomes, setOutcomes] = useState<MissionOutcomeRecord[]>([]);
  const [transitionKey, setTransitionKey] = useState(0);

  const chapter = FETIH_CHAPTER_1;
  const missions = chapter.missions;
  const currentMission = missions[missionIdx];

  const totalScore = outcomes.reduce((sum, item) => sum + item.pointsEarned, 0);
  const completedIds = outcomes.map((o) => o.missionId);
  const correctCount = outcomes.filter((o) => o.isCorrect).length;
  const progressPercent =
    phase === "intro"
      ? 0
      : phase === "summary"
        ? 100
        : Math.round(((missionIdx + (selectedOption ? 1 : 0)) / missions.length) * 100);

  const startGame = () => {
    setPhase("mission");
    setMissionIdx(0);
    setSelectedOption(null);
    setOutcomes([]);
    setTransitionKey((k) => k + 1);
  };

  const handleSelectOption = (opt: FetihOption) => {
    if (selectedOption || !currentMission) return;
    setSelectedOption(opt);
    setOutcomes((prev) => [
      ...prev.filter((o) => o.missionId !== currentMission.id),
      {
        missionId: currentMission.id,
        selectedOptionId: opt.id,
        isCorrect: opt.isCorrect,
        pointsEarned: opt.points,
      },
    ]);
  };

  const handleNextStep = () => {
    if (missionIdx + 1 < missions.length) {
      setMissionIdx((i) => i + 1);
      setSelectedOption(null);
      setTransitionKey((k) => k + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setPhase("summary");
      setTransitionKey((k) => k + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const rank = evaluateChapterScore(outcomes, chapter.maxScore);

  return (
    <div className="bg-[#090B0E] text-[#F5EFE2] border border-[#C5A15B]/50 shadow-2xl overflow-hidden">
      {/* Ottoman Ornamental Top Accent Bar */}
      <div className="h-1.5 bg-gradient-to-r from-[#580E1B] via-[#C5A15B] to-[#580E1B]" />

      {/* Game HUD Header (Always visible during gameplay & summary) */}
      <div className="bg-[#110C10] border-b border-[#C5A15B]/30 px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center border border-[#C5A15B] bg-gradient-to-br from-[#6B1324] to-[#26070D] text-[#F5E6C4] shrink-0">
            <Crown className="w-5 h-5 text-[#C5A15B]" />
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-[0.24em] text-[#C5A15B] font-semibold">
              {chapter.chapterTitle} • DEMO
            </span>
            <h1 className="font-serif text-lg sm:text-2xl font-bold text-[#F7EEDC]">
              {chapter.gameTitle}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <div className="text-right">
            <span className="block text-[10px] uppercase tracking-wider text-[#B6A98F]">
              Komutan Puanı
            </span>
            <strong className="font-serif text-xl sm:text-2xl font-bold text-[#E7C679]">
              {totalScore} <span className="text-xs font-normal text-[#9D8F74]">/ {chapter.maxScore}</span>
            </strong>
          </div>

          <div className="w-32 sm:w-44">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-[#D8BA7D] mb-1">
              <span>İlerleme</span>
              <span>
                {phase === "intro"
                  ? "Hazır"
                  : phase === "summary"
                    ? `${missions.length}/${missions.length}`
                    : `${missionIdx + 1}/${missions.length}`}
              </span>
            </div>
            <div className="h-2 bg-[#1E191E] border border-[#C5A15B]/30 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#8A1C32] via-[#C5A15B] to-[#F3D78C] transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {phase !== "intro" && (
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#C5A15B]/50 text-[#E7C679] hover:bg-[#C5A15B]/15 transition-colors"
              title="Bölümü baştan başlat"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Yeniden Oyna</span>
            </button>
          )}
        </div>
      </div>

      {/* PHASE 1: CINEMATIC PROLOGUE */}
      {phase === "intro" && (
        <div key={`intro-${transitionKey}`} className="turan-game-fade-in">
          <div className="relative min-h-[360px] sm:min-h-[430px] flex items-end overflow-hidden border-b border-[#C5A15B]/30">
            <img
              src="/images/games/sultan-mehmed-camp.jpg"
              alt="Fatih Sultan Mehmet 1453 Kuşatma Karargahı"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-55 scale-[1.01]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E] via-[#090B0E]/70 to-[#2D0912]/45" />

            <div className="relative z-10 w-full max-w-5xl mx-auto p-6 sm:p-10 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#6B1324]/90 border border-[#C5A15B] text-[11px] uppercase tracking-[0.22em] text-[#F7E7C4] font-semibold">
                <Swords className="w-3.5 h-3.5 text-[#C5A15B]" />
                <span>Rolünüz: Fatih Sultan Mehmet (Sultan II. Mehmed)</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#F8F1E3] leading-tight">
                {chapter.prologueTitle}
              </h2>
              <p className="font-serif italic text-lg sm:text-2xl text-[#E7C679] border-l-2 border-[#C5A15B] pl-4">
                {chapter.prologueQuote}
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4 text-sm sm:text-base text-[#DDD4C1] leading-relaxed">
              {chapter.prologueParagraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}

              <div className="pt-2 grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
                {missions.map((m) => (
                  <div
                    key={m.id}
                    className="p-2.5 bg-[#121015] border border-[#C5A15B]/30 text-center space-y-1"
                  >
                    <span className="block text-[#C5A15B] font-bold">{m.code}</span>
                    <span className="block text-[#E5DEC9] line-clamp-2">{m.title}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={startGame}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm uppercase tracking-[0.18em] font-bold bg-gradient-to-r from-[#C5A15B] via-[#E5C67E] to-[#C5A15B] text-[#101318] hover:brightness-110 transition-all shadow-lg shadow-[#C5A15B]/20"
                >
                  <Flame className="w-4 h-4" />
                  <span>Bölüm 1’i Başlat</span>
                  <ChevronRight className="w-4 h-4" />
                </button>

                <Link
                  href="/"
                  className="px-5 py-3.5 text-xs uppercase tracking-widest border border-[#C5A15B]/40 text-[#D8BA7D] hover:bg-[#C5A15B]/10 transition-colors"
                >
                  Turan Medya’ya Dön
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <FetihMapSvg activeFocus="constantinople" completedMissionIds={[]} />
            </div>
          </div>
        </div>
      )}

      {/* PHASE 2: ACTIVE MISSION */}
      {phase === "mission" && currentMission && (
        <div
          key={`mission-${currentMission.id}-${transitionKey}`}
          className="turan-game-fade-in p-5 sm:p-8 space-y-6"
        >
          {/* Mission Step Indicators */}
          <div className="flex flex-wrap items-center gap-2">
            {missions.map((m, idx) => {
              const pastOutcome = outcomes.find((o) => o.missionId === m.id);
              const isCurrent = idx === missionIdx;
              return (
                <div
                  key={m.id}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-wider border transition-colors ${
                    isCurrent
                      ? "bg-[#6B1324] border-[#C5A15B] text-[#F8F1E3] font-bold"
                      : pastOutcome?.isCorrect
                        ? "bg-emerald-950/50 border-emerald-500/50 text-emerald-300"
                        : pastOutcome
                          ? "bg-red-950/50 border-red-500/50 text-red-300"
                          : "bg-[#121015] border-[#2A252B] text-[#8E8473]"
                  }`}
                >
                  <span>{m.code}</span>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Left Column: Historical Scene + Live Interactive Map */}
            <div className="lg:col-span-5 space-y-4">
              <div className="relative overflow-hidden border border-[#C5A15B]/50 bg-[#120D11]">
                <img
                  src={currentMission.imagePath}
                  alt={currentMission.imageAlt}
                  className="w-full h-52 sm:h-60 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E] via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="px-2.5 py-0.5 bg-[#090B0E]/90 border border-[#C5A15B]/50 text-[#E7C679] font-semibold">
                    {currentMission.dateLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#6B1324]/90 text-[#F5EFE2]">
                    <MapPin className="w-3 h-3 text-[#C5A15B]" />
                    {currentMission.locationLabel}
                  </span>
                </div>
              </div>

              <FetihMapSvg
                activeFocus={currentMission.mapFocus}
                completedMissionIds={completedIds}
              />
            </div>

            {/* Right Column: Briefing + Strategic Decision + Animated Feedback */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-[#121015] border border-[#C5A15B]/35 p-5 sm:p-6 space-y-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#C5A15B] font-semibold">
                  <ScrollText className="w-4 h-4" />
                  <span>{currentMission.code} — DİVAN BRİFİNGİ</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#F8F1E3]">
                  {currentMission.title}
                </h2>
                <div className="space-y-3 text-sm sm:text-[15px] text-[#DED5C3] leading-relaxed">
                  {currentMission.briefingParagraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </div>

              {/* Decision Question */}
              <div className="space-y-3">
                <h3 className="font-serif text-lg sm:text-xl font-bold text-[#E7C679] flex items-start gap-2.5">
                  <Compass className="w-5 h-5 text-[#C5A15B] shrink-0 mt-1" />
                  <span>{currentMission.question}</span>
                </h3>

                <div className="space-y-3">
                  {currentMission.options.map((opt) => {
                    const isPicked = selectedOption?.id === opt.id;
                    const reveal = Boolean(selectedOption);

                    let btnStyle =
                      "bg-[#141218] border-[#332C28] hover:border-[#C5A15B] hover:bg-[#1B171B] text-[#F5EFE2]";
                    if (reveal) {
                      if (opt.isCorrect) {
                        btnStyle =
                          "bg-emerald-950/60 border-emerald-400 text-emerald-50 shadow-lg shadow-emerald-900/30";
                      } else if (isPicked && !opt.isCorrect) {
                        btnStyle = "bg-red-950/60 border-red-400 text-red-100";
                      } else {
                        btnStyle = "bg-[#111014] border-[#262224] text-[#7D7466] opacity-70";
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={Boolean(selectedOption)}
                        onClick={() => handleSelectOption(opt)}
                        className={`w-full text-left p-4 sm:p-5 border transition-all duration-200 flex items-start gap-4 ${btnStyle}`}
                      >
                        <span
                          className={`w-8 h-8 flex items-center justify-center font-serif font-bold text-sm shrink-0 border ${
                            reveal && opt.isCorrect
                              ? "bg-emerald-500 text-[#090B0E] border-emerald-300"
                              : reveal && isPicked && !opt.isCorrect
                                ? "bg-red-600 text-white border-red-300"
                                : "bg-[#22181B] text-[#C5A15B] border-[#C5A15B]/50"
                          }`}
                        >
                          {opt.id}
                        </span>
                        <div className="space-y-1 flex-1">
                          <span className="block font-semibold text-sm sm:text-base">{opt.title}</span>
                          <span className="block text-xs sm:text-[13px] opacity-80">{opt.subtitle}</span>
                        </div>
                        {reveal && opt.isCorrect && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        )}
                        {reveal && isPicked && !opt.isCorrect && (
                          <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Outcome Feedback Banner with Success Animation or Historical Correction */}
              {selectedOption && (
                <div
                  className={`p-5 border-2 space-y-3 turan-game-pop ${
                    selectedOption.isCorrect
                      ? "bg-gradient-to-br from-emerald-950/80 via-[#0E1E1A] to-[#111510] border-emerald-400/80 shadow-lg shadow-emerald-900/30"
                      : "bg-gradient-to-br from-[#2B0C12] via-[#1C0B0F] to-[#120D10] border-red-400/80"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {selectedOption.isCorrect ? (
                        <Sparkles className="w-5 h-5 text-[#E7C679] animate-pulse" />
                      ) : (
                        <ShieldAlert className="w-5 h-5 text-red-400" />
                      )}
                      <h4 className="font-serif text-lg font-bold text-[#F8F1E3]">
                        {selectedOption.feedbackTitle}
                      </h4>
                    </div>
                    <span
                      className={`px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                        selectedOption.isCorrect
                          ? "bg-[#C5A15B] text-[#090B0E]"
                          : "bg-red-900/70 text-red-200 border border-red-400/40"
                      }`}
                    >
                      +{selectedOption.points} Puan
                    </span>
                  </div>

                  <p className="text-sm text-[#EAE2D0] leading-relaxed">
                    {selectedOption.historicalExplanation}
                  </p>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="inline-flex items-center gap-2 px-6 py-3 text-xs uppercase tracking-[0.18em] font-bold bg-[#C5A15B] text-[#090B0E] hover:bg-[#E5C67E] transition-colors"
                    >
                      <span>
                        {missionIdx + 1 < missions.length
                          ? "Sonraki Göreve Geç"
                          : "Bölüm Değerlendirmesini Gör"}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PHASE 3: CHAPTER 1 EVALUATION SUMMARY */}
      {phase === "summary" && (
        <div key={`summary-${transitionKey}`} className="turan-game-fade-in p-6 sm:p-10 space-y-8">
          <div className="max-w-4xl mx-auto bg-gradient-to-b from-[#1A0D12] to-[#0E1117] border border-[#C5A15B] p-6 sm:p-10 text-center space-y-5">
            <div className="w-16 h-16 mx-auto flex items-center justify-center border-2 border-[#C5A15B] bg-[#6B1324] text-[#F7E7C4] shadow-lg shadow-[#C5A15B]/20">
              <Trophy className="w-8 h-8 text-[#E7C679]" />
            </div>
            <span className="inline-block px-3 py-1 text-[11px] uppercase tracking-[0.25em] bg-[#C5A15B]/20 border border-[#C5A15B]/50 text-[#E7C679] font-bold">
              {rank.badge}
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#F8F1E3]">
              {rank.title}
            </h2>
            <p className="text-sm sm:text-base text-[#DDD4C1] max-w-2xl mx-auto leading-relaxed">
              {rank.summary}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 max-w-2xl mx-auto">
              <div className="p-4 bg-[#090B0E]/80 border border-[#C5A15B]/40">
                <span className="block text-[11px] uppercase tracking-wider text-[#B6A98F]">
                  Toplam Başarı Puanı
                </span>
                <strong className="font-serif text-3xl font-bold text-[#E7C679]">
                  {totalScore} / {chapter.maxScore}
                </strong>
              </div>
              <div className="p-4 bg-[#090B0E]/80 border border-[#C5A15B]/40">
                <span className="block text-[11px] uppercase tracking-wider text-[#B6A98F]">
                  Doğru Strateji
                </span>
                <strong className="font-serif text-3xl font-bold text-emerald-400">
                  {correctCount} / {missions.length}
                </strong>
              </div>
              <div className="p-4 bg-[#090B0E]/80 border border-[#C5A15B]/40">
                <span className="block text-[11px] uppercase tracking-wider text-[#B6A98F]">
                  Tamamlanan Bölüm
                </span>
                <strong className="font-serif text-xl font-bold text-[#F5EFE2] mt-1 block">
                  Bölüm 1 (Demo)
                </strong>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={startGame}
                className="inline-flex items-center gap-2 px-7 py-3.5 text-xs uppercase tracking-[0.18em] font-bold bg-[#C5A15B] text-[#090B0E] hover:bg-[#E5C67E] transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Bölümü Yeniden Oyna</span>
              </button>
              <Link
                href="/"
                className="px-6 py-3.5 text-xs uppercase tracking-[0.18em] font-semibold border border-[#C5A15B]/50 text-[#E7C679] hover:bg-[#C5A15B]/15 transition-colors"
              >
                Ana Sayfaya Dön
              </Link>
            </div>
          </div>

          {/* Per-Mission Scorecard */}
          <div className="max-w-4xl mx-auto space-y-3">
            <h3 className="font-serif text-xl font-bold text-[#E7C679] flex items-center gap-2">
              <Award className="w-5 h-5 text-[#C5A15B]" />
              <span>Sefer Karar Karnesi</span>
            </h3>
            <div className="divide-y divide-[#2B2527] border border-[#C5A15B]/35 bg-[#121015]">
              {missions.map((m) => {
                const rec = outcomes.find((o) => o.missionId === m.id);
                const chosen = m.options.find((opt) => opt.id === rec?.selectedOptionId);
                return (
                  <div
                    key={m.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase tracking-widest text-[#C5A15B] font-bold">
                        {m.code} • {m.title}
                      </span>
                      <p className="text-[#EAE2D0]">
                        {chosen ? `${chosen.id}) ${chosen.title}` : "Karar verilmedi"}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 px-3 py-1 text-xs font-bold ${
                        rec?.isCorrect
                          ? "bg-emerald-950 text-emerald-300 border border-emerald-500/40"
                          : "bg-red-950 text-red-300 border border-red-500/40"
                      }`}
                    >
                      {rec?.isCorrect ? `Doğru (+${rec.pointsEarned})` : "Hatalı (+0)"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
