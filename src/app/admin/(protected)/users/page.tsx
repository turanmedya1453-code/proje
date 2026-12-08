"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck, Unlock } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch } from "@/lib/admin-client";
import { useLanguage } from "@/components/LanguageProvider";
import { getAdminDict } from "@/lib/i18n-admin";

interface UserRow {
  id: string;
  email: string;
  username: string;
  fullName: string;
  isActive: boolean;
  mfaEnabled: boolean;
  failedLoginAttempts: number;
  lockedUntil: string | null;
  role: { id: string; name: string; displayName: string };
}

interface RoleRow {
  id: string;
  name: string;
  displayName: string;
  description: string;
  permissions: { permission: { key: string; description: string } }[];
}

function UsersContent() {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).users;
  const [users, setUsers] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);

  const load = async () => {
    const res = await adminFetch("/api/admin/users");
    if (res.ok) {
      const d = await res.json();
      setUsers(d.users || []);
      setRoles(d.roles || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateUser = async (id: string, patch: Record<string, unknown>) => {
    await adminFetch("/api/admin/users", {
      method: "PATCH",
      body: JSON.stringify({ id, ...patch }),
    });
    await load();
  };

  return (
    <div className="space-y-8">
      <div className="bg-[var(--bg-surface)] border border-[#C5A15B]/50 p-6 flex items-start gap-4">
        <ShieldCheck className="w-6 h-6 text-[#C5A15B] shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs">
          <p className="font-serif text-base font-bold text-[var(--text-primary)]">
            {users[0]?.fullName || "Aliyev Amirxan"} (@{users[0]?.username || "aliyevamirxan1453"})
          </p>
          <p className="text-[var(--text-muted)]">
            {t.statusActive} • {users[0]?.role.displayName || "Super Admin"}
          </p>
        </div>
      </div>

      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)]">
            <tr>
              <th className="p-3">{t.colUser}</th>
              <th className="p-3">{t.colRole}</th>
              <th className="p-3">{t.colMfa}</th>
              <th className="p-3">{t.colStatus}</th>
              <th className="p-3 text-right">{t.colActions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="p-3">
                  <div className="font-semibold">
                    {u.fullName} <span className="font-mono text-[11px] text-[var(--text-muted)]">(@{u.username})</span>
                  </div>
                </td>
                <td className="p-3 font-semibold text-[#A48240] dark:text-[#D8BA7D]">{u.role.displayName}</td>
                <td className="p-3">{u.mfaEnabled ? t.mfaActive : t.mfaOff}</td>
                <td className="p-3">{u.isActive ? t.statusActive : t.statusInactive}</td>
                <td className="p-3 text-right space-x-2">
                  {u.lockedUntil && (
                    <button
                      type="button"
                      onClick={() => updateUser(u.id, { unlockAccount: true })}
                      className="inline-flex items-center gap-1 px-2 py-1 border border-amber-500 text-amber-500"
                    >
                      <Unlock className="w-3 h-3" /> {t.unlockBtn}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-4">
        <h2 className="font-serif text-lg font-bold">{t.rbacTitle}</h2>
        <div className="grid grid-cols-1 max-w-xl gap-4">
          {roles
            .filter((r) => r.name === "SUPER_ADMIN")
            .map((r) => (
              <div key={r.id} className="border border-[#C5A15B]/50 p-5 space-y-2 text-xs">
                <div className="font-serif text-base font-bold text-[#A48240] dark:text-[#D8BA7D]">{r.displayName}</div>
                <p className="text-[var(--text-muted)]">{r.description}</p>
                <ul className="pt-2 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-1 font-mono text-[11px]">
                  {r.permissions.map((p) => (
                    <li key={p.permission.key}>• {p.permission.key}</li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}

export default function AdminUsersPage() {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).users;

  return (
    <AdminShell title={t.title} subtitle={t.subtitle}>
      {() => <UsersContent />}
    </AdminShell>
  );
}
