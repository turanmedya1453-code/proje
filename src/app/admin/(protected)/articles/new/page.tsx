"use client";

import React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ArticleEditorForm } from "@/components/admin/ArticleEditorForm";
import { useLanguage } from "@/components/LanguageProvider";
import { getAdminDict } from "@/lib/i18n-admin";

export default function NewArticlePage() {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).articles;

  return (
    <AdminShell title={t.newTitle} subtitle={t.newSubtitle}>
      {(session) => {
        const perms = new Set(session.permissions || []);
        return (
          <ArticleEditorForm
            canPublish={perms.has("articles.publish")}
            canDelete={perms.has("articles.delete")}
          />
        );
      }}
    </AdminShell>
  );
}
