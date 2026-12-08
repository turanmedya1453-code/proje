"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch } from "@/lib/admin-client";
import { useLanguage } from "@/components/LanguageProvider";
import { getAdminDict } from "@/lib/i18n-admin";

interface AuditRow {
  id: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  detailsJson: string;
  ipAddress: string | null;
  createdAt: string;
  user: { email: string; fullName: string } | null;
}

function AuditContent() {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).audit;
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [filter, setFilter] = useState("ALL");

  const load = async () => {
    const res = await adminFetch(`/api/admin/audit?resourceType=${filter}`);
    if (res.ok) {
      const d = await res.json();
      setLogs(d.logs || []);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
        >
          <option value="ALL">{t.allResources}</option>
          <option value="auth">{t.auth}</option>
          <option value="article">{t.article}</option>
          <option value="media">{t.media}</option>
          <option value="settings">{t.settings}</option>
          <option value="user">{t.user}</option>
        </select>
      </div>

      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)]">
            <tr>
              <th className="p-3">{t.colTime}</th>
              <th className="p-3">{t.colAction}</th>
              <th className="p-3">{t.colUser}</th>
              <th className="p-3">{t.colIp}</th>
              <th className="p-3">{t.colDetails}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="p-3 whitespace-nowrap">{new Date(l.createdAt).toISOString().slice(0, 19).replace("T", " ")}</td>
                <td className="p-3 font-mono font-semibold text-[#A48240] dark:text-[#D8BA7D]">{l.action}</td>
                <td className="p-3">{l.user ? `${l.user.fullName} (${l.user.email})` : t.systemAnon}</td>
                <td className="p-3 font-mono">{l.ipAddress || "—"}</td>
                <td className="p-3 font-mono text-[11px] max-w-md truncate">{l.detailsJson}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminAuditPage() {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).audit;

  return (
    <AdminShell title={t.title} subtitle={t.subtitle}>
      {() => <AuditContent />}
    </AdminShell>
  );
}
