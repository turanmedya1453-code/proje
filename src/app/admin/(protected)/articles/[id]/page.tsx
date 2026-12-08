"use client";

import React from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { ArticleEditorForm } from "@/components/admin/ArticleEditorForm";
import { useLanguage } from "@/components/LanguageProvider";
import { getAdminDict } from "@/lib/i18n-admin";

export default function EditArticlePage() {
  const params = useParams<{ id: string }>();
  const { lang } = useLanguage();
  const t = getAdminDict(lang).articles;

  return (
    <AdminShell title={t.editTitle} subtitle={t.editSubtitle}>
      {(session) => {
        const perms = new Set(session.permissions || []);
        return (
          <ArticleEditorForm
            articleId={params.id}
            canPublish={perms.has("articles.publish")}
            canDelete={perms.has("articles.delete")}
          />
        );
      }}
    </AdminShell>
  );
}
