"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Clock,
  Eye,
  EyeOff,
  Globe,
  Laptop,
  Pause,
  Play,
  RefreshCw,
  Search,
  ShieldAlert,
  Smartphone,
  Tablet,
  Trash2,
  UserCheck,
  Users,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch, type AdminUserSession } from "@/lib/admin-client";
import { useLanguage } from "@/components/LanguageProvider";
import { getAdminDict } from "@/lib/i18n-admin";

interface AnalyticsResponse {
  summary: {
    totalVisits: number;
    uniqueVisitors: number;
    returningVisits: number;
    newVisits: number;
    totalPageviews: number;
    avgDurationSeconds: number;
    activeNowCount: number;
  };
  liveVisitors: {
    id: string;
    ipAddress: string | null;
    country: string | null;
    countryCode: string | null;
    region: string | null;
    city: string | null;
    deviceType: string;
    browser: string;
    os: string;
    currentPath: string;
    currentTitle: string | null;
    durationSeconds: number;
    pageviewCount: number;
    isReturning: boolean;
    totalProfileVisits: number;
    lastActiveAt: string;
  }[];
  timelineChart: {
    label: string;
    visits: number;
    uniqueVisitors: number;
    pageviews: number;
  }[];
  breakdowns: {
    devices: { name: string; count: number }[];
    browsers: { name: string; count: number }[];
    operatingSystems: { name: string; count: number }[];
    countries: { country: string | null; countryCode: string | null; count: number }[];
    cities: { city: string; country: string | null; count: number }[];
    topPages: {
      path: string;
      pageTitle: string | null;
      articleSlug: string | null;
      views: number;
      avgDurationSeconds: number;
    }[];
  };
  visits: {
    id: string;
    profileId: string;
    totalProfileVisits: number;
    firstSeenAt: string;
    isReturning: boolean;
    isLive: boolean;
    ipAddress: string | null;
    ipAnonymized: boolean;
    country: string | null;
    countryCode: string | null;
    region: string | null;
    city: string | null;
    deviceType: string;
    browser: string;
    os: string;
    referrer: string | null;
    entryPath: string;
    currentPath: string;
    currentTitle: string | null;
    durationSeconds: number;
    pageviewCount: number;
    startedAt: string;
    lastActiveAt: string;
    pageviews: {
      id: string;
      path: string;
      pageTitle: string | null;
      articleSlug: string | null;
      durationSeconds: number;
      viewedAt: string;
    }[];
  }[];
  filterOptions: {
    countries: string[];
  };
}

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  if (s < 60) return `${s} sn`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m < 60) return `${m} dk ${rem} sn`;
  const h = Math.floor(m / 60);
  return `${h} sa ${m % 60} dk`;
}

function toIsoDateInput(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function AnalyticsContent({ session }: { session: AdminUserSession }) {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).analytics;

  const isSuperAdmin = session.user?.roleName === "SUPER_ADMIN";

  const [fromDate, setFromDate] = useState(() =>
    toIsoDateInput(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
  );
  const [toDate, setToDate] = useState(() => toIsoDateInput(new Date()));
  const [device, setDevice] = useState("ALL");
  const [country, setCountry] = useState("ALL");
  const [visitorType, setVisitorType] = useState("ALL");
  const [liveOnly, setLiveOnly] = useState(false);
  const [maskIp, setMaskIp] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [livePolling, setLivePolling] = useState(true);

  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [kvkkMsg, setKvkkMsg] = useState("");
  const [expandedVisitId, setExpandedVisitId] = useState<string | null>(null);

  const loadAnalytics = useCallback(
    async (silent = false) => {
      if (!isSuperAdmin) return;
      if (!silent) setLoading(true);
      setErr("");
      try {
        const params = new URLSearchParams({
          from: fromDate,
          to: toDate,
          device,
          country,
          visitorType,
          liveOnly: String(liveOnly),
          maskIp: String(maskIp),
          q: searchQuery,
        });
        const res = await adminFetch(`/api/admin/analytics?${params.toString()}`);
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          setErr(body.error || "Analytics fetch failed");
          return;
        }
        const json = (await res.json()) as AnalyticsResponse;
        setData(json);
      } catch {
        setErr("Network error");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [isSuperAdmin, fromDate, toDate, device, country, visitorType, liveOnly, maskIp, searchQuery]
  );

  useEffect(() => {
    loadAnalytics(false);
  }, [loadAnalytics]);

  // Real-time auto-refresh every 10 seconds when enabled
  useEffect(() => {
    if (!livePolling || !isSuperAdmin) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        loadAnalytics(true);
      }
    }, 10_000);
    return () => window.clearInterval(timer);
  }, [livePolling, isSuperAdmin, loadAnalytics]);

  const applyPreset = (days: number) => {
    const end = new Date();
    const start = new Date(end.getTime() - days * 24 * 60 * 60 * 1000);
    setFromDate(toIsoDateInput(start));
    setToDate(toIsoDateInput(end));
  };

  const handleKvkkAction = async (action: "anonymize_ips" | "purge_old", olderThanDays: number) => {
    const confirmText = action === "anonymize_ips" ? t.kvkkConfirmAnonymize : t.kvkkConfirmPurge;
    if (!window.confirm(confirmText)) return;
    setKvkkMsg("");
    setErr("");
    const res = await adminFetch("/api/admin/analytics/privacy", {
      method: "POST",
      body: JSON.stringify({ action, olderThanDays }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErr(body.error || "Error");
      return;
    }
    setKvkkMsg(`${t.kvkkDone} ${body.affectedVisits ?? 0}`);
    await loadAnalytics(false);
  };

  const deviceLabel = (d: string) => {
    if (d === "mobile") return t.mobile;
    if (d === "tablet") return t.tablet;
    if (d === "desktop") return t.desktop;
    return t.unknown;
  };

  const deviceIcon = (d: string) => {
    if (d === "mobile") return <Smartphone className="w-3.5 h-3.5 text-[#1CB0C7]" />;
    if (d === "tablet") return <Tablet className="w-3.5 h-3.5 text-[#C5A15B]" />;
    if (d === "desktop") return <Laptop className="w-3.5 h-3.5 text-emerald-500" />;
    return <Globe className="w-3.5 h-3.5 text-[var(--text-muted)]" />;
  };

  const formatLocation = (
    c: string | null,
    r: string | null,
    city: string | null
  ): string => {
    const parts = [c, r, city].filter((x): x is string => Boolean(x && x.trim()));
    return parts.length > 0 ? parts.join(" / ") : t.unavailable;
  };

  const maxTimelineVal = useMemo(() => {
    if (!data?.timelineChart.length) return 1;
    return Math.max(1, ...data.timelineChart.map((b) => Math.max(b.visits, b.pageviews)));
  }, [data]);

  if (!isSuperAdmin) {
    return (
      <div className="p-6 bg-red-500/10 border border-red-500/40 text-red-500 text-sm flex items-center gap-3">
        <ShieldAlert className="w-5 h-5 shrink-0" />
        <span>{t.unauthorized}</span>
      </div>
    );
  }

  const cardCls = "bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5";
  const inpCls =
    "px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]";

  return (
    <div className="space-y-6">
      {err && <div className="p-3 bg-red-500/10 border border-red-500/40 text-red-500 text-xs">{err}</div>}
      {kvkkMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/40 text-emerald-600 dark:text-emerald-300 text-xs">
          {kvkkMsg}
        </div>
      )}

      {/* Real-Time Control & Active Visitors Strip */}
      <section className="bg-[#101C2C] text-[#F5F2EA] border border-[#C5A15B]/40 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest ${
                livePolling ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40" : "bg-amber-500/20 text-amber-300 border border-amber-400/40"
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${livePolling ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
              {livePolling ? t.liveActiveBadge : t.livePausedBadge}
            </span>
            <h2 className="font-serif text-lg font-bold flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#C5A15B]" />
              <span>{t.liveSectionTitle}</span>
              <span className="text-[#C5A15B]">({data?.summary.activeNowCount ?? 0})</span>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLivePolling((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#243A57] hover:border-[#C5A15B]"
            >
              {livePolling ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{t.toggleLivePause}</span>
            </button>
            <button
              type="button"
              onClick={() => loadAnalytics(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#C5A15B] text-[#101C2C] font-semibold"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>{t.refreshNow}</span>
            </button>
          </div>
        </div>

        {!data?.liveVisitors.length ? (
          <p className="text-xs text-[#9299A3]">{t.noLiveVisitors}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {data.liveVisitors.slice(0, 9).map((lv) => (
              <div
                key={lv.id}
                className="bg-[#171B22] border border-[#243A57] p-3 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[#D8BA7D] font-semibold">
                    {lv.ipAddress ?? t.unavailable}
                  </span>
                  <span className="text-[11px] text-emerald-300 font-semibold">
                    {formatDuration(lv.durationSeconds)}
                  </span>
                </div>
                <div className="text-[11px] text-[#D4D0C5] truncate" title={lv.currentPath}>
                  {lv.currentPath} {lv.currentTitle ? `— ${lv.currentTitle}` : ""}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9299A3]">
                  <span>{formatLocation(lv.country, lv.region, lv.city)}</span>
                  <span>
                    {deviceLabel(lv.deviceType)} • {lv.browser} • {lv.os}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Filter Toolbar */}
      <section className={`${cardCls} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => applyPreset(1)} className="px-3 py-1.5 text-xs border border-[var(--border-subtle)] hover:border-[#C5A15B]">
              {t.preset24h}
            </button>
            <button type="button" onClick={() => applyPreset(7)} className="px-3 py-1.5 text-xs border border-[var(--border-subtle)] hover:border-[#C5A15B]">
              {t.preset7d}
            </button>
            <button type="button" onClick={() => applyPreset(30)} className="px-3 py-1.5 text-xs border border-[var(--border-subtle)] hover:border-[#C5A15B]">
              {t.preset30d}
            </button>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[var(--text-muted)]">{t.fromDate}:</span>
              <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className={inpCls} />
              <span className="text-[var(--text-muted)]">{t.toDate}:</span>
              <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className={inpCls} />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMaskIp((m) => !m)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border ${
              maskIp ? "border-[#C5A15B] bg-[#C5A15B]/15 font-semibold" : "border-[var(--border-subtle)]"
            }`}
          >
            {maskIp ? <EyeOff className="w-3.5 h-3.5 text-[#C5A15B]" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{t.maskIpLabel}</span>
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearchQuery(searchInput.trim());
          }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
        >
          <div className="lg:col-span-2 flex">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t.searchPlaceholder}
              className={`${inpCls} flex-1`}
            />
            <button type="submit" className="px-3 py-2 bg-[#101C2C] text-[#F5F2EA] text-xs flex items-center gap-1">
              <Search className="w-3.5 h-3.5" />
            </button>
          </div>

          <select value={device} onChange={(e) => setDevice(e.target.value)} className={inpCls}>
            <option value="ALL">{t.allDevices}</option>
            <option value="desktop">{t.desktop}</option>
            <option value="mobile">{t.mobile}</option>
            <option value="tablet">{t.tablet}</option>
            <option value="unknown">{t.unknown}</option>
          </select>

          <select value={country} onChange={(e) => setCountry(e.target.value)} className={inpCls}>
            <option value="ALL">{t.allCountries}</option>
            <option value="UNKNOWN">{t.unknownCountry}</option>
            {(data?.filterOptions.countries || []).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select value={visitorType} onChange={(e) => setVisitorType(e.target.value)} className={inpCls}>
            <option value="ALL">{t.allVisitorTypes}</option>
            <option value="new">{t.newVisitorsOnly}</option>
            <option value="returning">{t.returningOnly}</option>
          </select>

          <label className="flex items-center gap-2 text-xs px-3 py-2 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] cursor-pointer">
            <input type="checkbox" checked={liveOnly} onChange={(e) => setLiveOnly(e.target.checked)} />
            <span>{t.liveOnlyFilter}</span>
          </label>
        </form>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className={cardCls}>
          <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] block">{t.kpiActiveNow}</span>
          <div className="mt-2 flex items-center justify-between">
            <strong className="font-serif text-3xl font-bold text-emerald-500">
              {data?.summary.activeNowCount ?? 0}
            </strong>
            <Activity className="w-5 h-5 text-emerald-500" />
          </div>
        </div>
        <div className={cardCls}>
          <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] block">{t.kpiTotalVisits}</span>
          <div className="mt-2 flex items-center justify-between">
            <strong className="font-serif text-3xl font-bold">
              {(data?.summary.totalVisits ?? 0).toLocaleString("en-US")}
            </strong>
            <Users className="w-5 h-5 text-[#C5A15B]" />
          </div>
        </div>
        <div className={cardCls}>
          <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] block">{t.kpiUniqueVisitors}</span>
          <div className="mt-2 flex items-center justify-between">
            <strong className="font-serif text-3xl font-bold">
              {(data?.summary.uniqueVisitors ?? 0).toLocaleString("en-US")}
            </strong>
            <UserCheck className="w-5 h-5 text-[#1CB0C7]" />
          </div>
        </div>
        <div className={cardCls}>
          <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] block">{t.kpiReturning}</span>
          <div className="mt-2 flex items-center justify-between">
            <strong className="font-serif text-3xl font-bold text-[#A48240] dark:text-[#D8BA7D]">
              {data?.summary.returningVisits ?? 0}
            </strong>
            <RefreshCw className="w-5 h-5 text-[#C5A15B]" />
          </div>
        </div>
        <div className={cardCls}>
          <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] block">{t.kpiPageviews}</span>
          <div className="mt-2 flex items-center justify-between">
            <strong className="font-serif text-3xl font-bold">
              {(data?.summary.totalPageviews ?? 0).toLocaleString("en-US")}
            </strong>
            <Eye className="w-5 h-5 text-[#1CB0C7]" />
          </div>
        </div>
        <div className={cardCls}>
          <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] block">{t.kpiAvgDuration}</span>
          <div className="mt-2 flex items-center justify-between">
            <strong className="font-serif text-2xl font-bold">
              {formatDuration(data?.summary.avgDurationSeconds ?? 0)}
            </strong>
            <Clock className="w-5 h-5 text-[#C5A15B]" />
          </div>
        </div>
      </section>

      {/* Traffic Chart & Device Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`${cardCls} lg:col-span-2 space-y-4`}>
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold">{t.chartTrafficTitle}</h2>
            <div className="flex items-center gap-4 text-[11px]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#C5A15B] inline-block" /> {t.visitsLabel}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#1CB0C7] inline-block" /> {t.pageviewsLabel}
              </span>
            </div>
          </div>

          {!data?.timelineChart.length ? (
            <p className="text-xs text-[var(--text-muted)] py-10 text-center">{t.noData}</p>
          ) : (
            <div className="h-56 flex items-end gap-2 pt-4 pb-2 overflow-x-auto border-b border-[var(--border-subtle)]">
              {data.timelineChart.map((pt) => {
                const vPct = Math.max(4, Math.round((pt.visits / maxTimelineVal) * 100));
                const pPct = Math.max(4, Math.round((pt.pageviews / maxTimelineVal) * 100));
                return (
                  <div
                    key={pt.label}
                    title={`${pt.label}\n${t.visitsLabel}: ${pt.visits}\n${t.pageviewsLabel}: ${pt.pageviews}`}
                    className="min-w-[38px] flex-1 flex flex-col items-center gap-1.5 h-full justify-end group"
                  >
                    <div className="w-full flex items-end justify-center gap-1 h-44">
                      <div
                        style={{ height: `${vPct}%` }}
                        className="w-3 bg-[#C5A15B] group-hover:opacity-80 transition-all"
                      />
                      <div
                        style={{ height: `${pPct}%` }}
                        className="w-3 bg-[#1CB0C7] group-hover:opacity-80 transition-all"
                      />
                    </div>
                    <span className="text-[10px] text-[var(--text-muted)] whitespace-nowrap">
                      {pt.label.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className={`${cardCls} space-y-4`}>
          <h2 className="font-serif text-lg font-bold">{t.chartDevicesTitle}</h2>
          {!data?.breakdowns.devices.length ? (
            <p className="text-xs text-[var(--text-muted)]">{t.noData}</p>
          ) : (
            <div className="space-y-3">
              {data.breakdowns.devices.map((item) => {
                const total = data.summary.totalVisits || 1;
                const pct = Math.round((item.count / total) * 100);
                return (
                  <div key={item.name} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        {deviceIcon(item.name)}
                        <span>{deviceLabel(item.name)}</span>
                      </span>
                      <span>
                        {item.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 bg-[var(--bg-elevated)] overflow-hidden">
                      <div className="h-full bg-[#C5A15B]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Top Pages, Geography, Browsers & OS */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`${cardCls} space-y-3`}>
          <h2 className="font-serif text-lg font-bold">{t.chartTopPagesTitle}</h2>
          {!data?.breakdowns.topPages.length ? (
            <p className="text-xs text-[var(--text-muted)]">{t.noData}</p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)] text-xs">
              {data.breakdowns.topPages.slice(0, 8).map((pg) => (
                <div key={pg.path} className="py-2 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono font-semibold truncate" title={pg.path}>
                      {pg.path}
                    </p>
                    {pg.pageTitle && (
                      <p className="text-[11px] text-[var(--text-muted)] truncate">{pg.pageTitle}</p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-bold text-[#A48240] dark:text-[#D8BA7D] block">{pg.views}</span>
                    <span className="text-[10px] text-[var(--text-muted)]">
                      {formatDuration(pg.avgDurationSeconds)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={`${cardCls} space-y-4`}>
          <h2 className="font-serif text-lg font-bold">{t.chartGeoTitle}</h2>
          <div>
            <h3 className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2">
              {t.countriesTitle}
            </h3>
            <div className="space-y-2 text-xs">
              {(data?.breakdowns.countries || []).slice(0, 6).map((c, idx) => (
                <div key={`${c.country ?? "none"}-${idx}`} className="flex items-center justify-between">
                  <span>{c.country ?? t.unavailable}</span>
                  <span className="font-semibold text-[#C5A15B]">{c.count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="pt-3 border-t border-[var(--border-subtle)]">
            <h3 className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2">
              {t.citiesTitle}
            </h3>
            {!data?.breakdowns.cities.length ? (
              <p className="text-xs text-[var(--text-muted)]">{t.unavailable}</p>
            ) : (
              <div className="space-y-1.5 text-xs">
                {data.breakdowns.cities.slice(0, 6).map((ct) => (
                  <div key={`${ct.city}-${ct.country}`} className="flex items-center justify-between">
                    <span>
                      {ct.city}
                      {ct.country ? `, ${ct.country}` : ""}
                    </span>
                    <span className="font-semibold">{ct.count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className={`${cardCls} space-y-4`}>
          <h2 className="font-serif text-lg font-bold">{t.chartTechTitle}</h2>
          <div>
            <h3 className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2">
              {t.browsersTitle}
            </h3>
            <div className="space-y-1.5 text-xs">
              {(data?.breakdowns.browsers || []).slice(0, 6).map((b) => (
                <div key={b.name} className="flex items-center justify-between">
                  <span>{b.name}</span>
                  <span className="font-semibold text-[#1CB0C7]">{b.count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="pt-3 border-t border-[var(--border-subtle)]">
            <h3 className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-semibold mb-2">
              {t.osTitle}
            </h3>
            <div className="space-y-1.5 text-xs">
              {(data?.breakdowns.operatingSystems || []).slice(0, 6).map((o) => (
                <div key={o.name} className="flex items-center justify-between">
                  <span>{o.name}</span>
                  <span className="font-semibold">{o.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Visitor Logs Table */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
        <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <h2 className="font-serif text-lg font-bold">{t.tableTitle}</h2>
          <span className="text-xs text-[var(--text-muted)]">
            {data?.visits.length ?? 0} / {data?.summary.totalVisits ?? 0}
          </span>
        </div>

        {!data?.visits.length ? (
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">{t.noData}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)]">
                <tr>
                  <th className="p-3">{t.colDateTime}</th>
                  <th className="p-3">{t.colIp}</th>
                  <th className="p-3">{t.colLocation}</th>
                  <th className="p-3">{t.colPagesViewed}</th>
                  <th className="p-3">{t.colDuration}</th>
                  <th className="p-3">{t.colDeviceTech}</th>
                  <th className="p-3">{t.colVisitsFreq}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {data.visits.map((v) => {
                  const isOpen = expandedVisitId === v.id;
                  return (
                    <React.Fragment key={v.id}>
                      <tr className="hover:bg-[var(--bg-elevated)]/60 align-top">
                        <td className="p-3 whitespace-nowrap">
                          <div className="font-mono">
                            {new Date(v.startedAt).toISOString().slice(0, 19).replace("T", " ")}
                          </div>
                          {v.isLive && (
                            <span className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 text-[10px] bg-emerald-500/15 text-emerald-500 font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              {t.liveDot}
                            </span>
                          )}
                        </td>
                        <td className="p-3 font-mono whitespace-nowrap">
                          {v.ipAddress ? (
                            <span>{v.ipAddress}</span>
                          ) : v.ipAnonymized ? (
                            <span className="text-[var(--text-muted)] italic">{t.anonymizedBadge}</span>
                          ) : (
                            <span className="text-[var(--text-muted)]">{t.unavailable}</span>
                          )}
                        </td>
                        <td className="p-3">
                          {formatLocation(v.country, v.region, v.city)}
                        </td>
                        <td className="p-3 max-w-xs">
                          <div className="font-mono truncate" title={v.currentPath}>
                            {v.currentPath}
                          </div>
                          <button
                            type="button"
                            onClick={() => setExpandedVisitId(isOpen ? null : v.id)}
                            className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#A48240] dark:text-[#D8BA7D] font-semibold hover:underline"
                          >
                            {isOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            <span>
                              {isOpen ? t.hideJourney : `${t.viewJourney} (${v.pageviewCount})`}
                            </span>
                          </button>
                        </td>
                        <td className="p-3 whitespace-nowrap font-semibold">
                          {formatDuration(v.durationSeconds)}
                        </td>
                        <td className="p-3">
                          <div className="inline-flex items-center gap-1.5 font-semibold">
                            {deviceIcon(v.deviceType)}
                            <span>{deviceLabel(v.deviceType)}</span>
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)]">
                            {v.browser} • {v.os}
                          </div>
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase ${
                              v.isReturning
                                ? "bg-[#C5A15B]/20 text-[#A48240] dark:text-[#D8BA7D]"
                                : "bg-[#1CB0C7]/20 text-[#0D8A9E] dark:text-[#1CB0C7]"
                            }`}
                          >
                            {v.isReturning
                              ? `${t.returningBadge} (#${v.totalProfileVisits})`
                              : t.newBadge}
                          </span>
                        </td>
                      </tr>
                      {isOpen && (
                        <tr className="bg-[var(--bg-elevated)]/70">
                          <td colSpan={7} className="p-4">
                            <div className="space-y-1.5 text-xs">
                              {v.pageviews.map((pv) => (
                                <div
                                  key={pv.id}
                                  className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)]/60 pb-1.5"
                                >
                                  <div>
                                    <span className="font-mono font-semibold">{pv.path}</span>
                                    {pv.pageTitle && (
                                      <span className="text-[var(--text-muted)] ml-2">— {pv.pageTitle}</span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-4 text-[11px] text-[var(--text-muted)]">
                                    <span>{formatDuration(pv.durationSeconds)}</span>
                                    <span className="font-mono">
                                      {new Date(pv.viewedAt).toISOString().slice(11, 19)} UTC
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* KVKK & Privacy Controls */}
      <section className={`${cardCls} space-y-3`}>
        <h2 className="font-serif text-lg font-bold flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-[#C5A15B]" />
          <span>{t.kvkkTitle}</span>
        </h2>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{t.kvkkDesc}</p>
        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => handleKvkkAction("anonymize_ips", 30)}
            className="px-3 py-2 text-xs border border-[#C5A15B] text-[#A48240] dark:text-[#D8BA7D] font-semibold hover:bg-[#C5A15B]/10"
          >
            {t.kvkkAnonymize30}
          </button>
          <button
            type="button"
            onClick={() => handleKvkkAction("anonymize_ips", 0)}
            className="px-3 py-2 text-xs border border-[var(--border-subtle)] hover:border-amber-500"
          >
            {t.kvkkAnonymizeAll}
          </button>
          <button
            type="button"
            onClick={() => handleKvkkAction("purge_old", 90)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs bg-red-600/90 text-white font-semibold"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.kvkkPurge90}</span>
          </button>
        </div>
      </section>
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).analytics;

  return (
    <AdminShell title={t.title} subtitle={t.subtitle}>
      {(session) => <AnalyticsContent session={session} />}
    </AdminShell>
  );
}
