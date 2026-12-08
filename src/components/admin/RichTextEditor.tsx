"use client";

import React, { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import LinkExt from "@tiptap/extension-link";
import ImageExt from "@tiptap/extension-image";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import Youtube from "@tiptap/extension-youtube";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Quote,
  Link2,
  Image as ImageIcon,
  Youtube as YoutubeIcon,
  Table as TableIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Undo,
  Redo,
  Upload,
  FileSearch,
} from "lucide-react";
import { adminFetch } from "@/lib/admin-client";

interface InternalArticleOption {
  id: string;
  title: string;
  slug: string;
}

export function RichTextEditor({
  value,
  onChange,
  internalArticles = [],
}: {
  value: string;
  onChange: (html: string) => void;
  internalArticles?: InternalArticleOption[];
}) {
  const [uploading, setUploading] = useState(false);
  const [showInternalPicker, setShowInternalPicker] = useState(false);
  const [mediaErr, setMediaErr] = useState("");

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4, 5, 6] },
      }),
      Underline,
      LinkExt.configure({
        openOnClick: false,
        HTMLAttributes: { rel: "noopener noreferrer" },
      }),
      ImageExt.configure({
        HTMLAttributes: { loading: "lazy" },
      }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      Youtube.configure({
        controls: true,
        nocookie: true,
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Placeholder.configure({
        placeholder: "Maqola matnini shu yerga yozing...",
      }),
    ],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "editorial-prose min-h-[380px] p-5 focus:outline-none bg-[var(--bg-surface)] text-[var(--text-primary)]",
      },
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value, false);
    }
  }, [value, editor]);

  if (!editor) return null;

  const setHeading = (level: number) => {
    if (level === 0) {
      editor.chain().focus().setParagraph().run();
    } else {
      editor.chain().focus().toggleHeading({ level: level as 1 | 2 | 3 | 4 | 5 | 6 }).run();
    }
  };

  const addLink = () => {
    const prev = editor.getAttributes("link").href || "";
    const url = window.prompt("Havola URL manzili (https://... yoki /maqola/...):", prev);
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().unsetLink().run();
      return;
    }
    editor.chain().focus().setLink({ href: url.trim() }).run();
  };

  const addImageByUrl = () => {
    const url = window.prompt("Rasm URL manzili:");
    if (!url) return;
    const alt = window.prompt("Rasm tavsifi (Alt Text):") || "";
    editor.chain().focus().setImage({ src: url.trim(), alt }).run();
  };

  const uploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMediaErr("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "articles");
      fd.append("altText", file.name.replace(/\.[^.]+$/, ""));
      const res = await adminFetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setMediaErr(data.error || "Rasm yuklanmadi.");
        return;
      }
      const mediaUrl = data.media?.publicUrl;
      if (mediaUrl) {
        editor.chain().focus().setImage({ src: mediaUrl, alt: data.media.altText || "" }).run();
      }
    } catch {
      setMediaErr("Rasm yuklashda tarmoq xatoligi yuz berdi.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const addYoutube = () => {
    const url = window.prompt("YouTube video URL manzilini kiriting:");
    if (!url) return;
    editor.commands.setYoutubeVideo({ src: url.trim(), width: 640, height: 360 });
  };

  const btnCls = (active = false) =>
    `p-1.5 border text-xs transition-colors ${
      active
        ? "bg-[#C5A15B] text-[#101C2C] border-[#C5A15B]"
        : "border-transparent hover:border-[#C5A15B] text-[var(--text-primary)]"
    }`;

  return (
    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      {/* Toolbar */}
      <div className="p-2 border-b border-[var(--border-subtle)] flex flex-wrap items-center gap-1 bg-[var(--bg-elevated)]">
        <select
          aria-label="Heading"
          onChange={(e) => setHeading(Number(e.target.value))}
          value={
            [1, 2, 3, 4, 5, 6].find((lvl) => editor.isActive("heading", { level: lvl })) ?? 0
          }
          className="px-2 py-1 text-xs border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
        >
          <option value={0}>Text</option>
          <option value={1}>H1</option>
          <option value={2}>H2</option>
          <option value={3}>H3</option>
          <option value={4}>H4</option>
          <option value={5}>H5</option>
          <option value={6}>H6</option>
        </select>

        <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className={btnCls(editor.isActive("bold"))} title="Qalin">
          <Bold className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className={btnCls(editor.isActive("italic"))} title="Kursiv">
          <Italic className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleUnderline().run()} className={btnCls(editor.isActive("underline"))} title="Tagiga chizilgan">
          <UnderlineIcon className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleBlockquote().run()} className={btnCls(editor.isActive("blockquote"))} title="Iqtibos">
          <Quote className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-[#DFD8C8] dark:bg-[#283344] mx-1" />

        <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className={btnCls(editor.isActive("bulletList"))} title="Belgili ro‘yxat">
          <List className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={btnCls(editor.isActive("orderedList"))} title="Raqamli ro‘yxat">
          <ListOrdered className="w-4 h-4" />
        </button>

        <button type="button" onClick={() => editor.chain().focus().setTextAlign("left").run()} className={btnCls(editor.isActive({ textAlign: "left" }))} title="Chapga">
          <AlignLeft className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().setTextAlign("center").run()} className={btnCls(editor.isActive({ textAlign: "center" }))} title="Markazga">
          <AlignCenter className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().setTextAlign("right").run()} className={btnCls(editor.isActive({ textAlign: "right" }))} title="O‘ngga">
          <AlignRight className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-[#DFD8C8] dark:bg-[#283344] mx-1" />

        <button type="button" onClick={addLink} className={btnCls(editor.isActive("link"))} title="Havola qo‘shish">
          <Link2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setShowInternalPicker(!showInternalPicker)}
          className={btnCls(showInternalPicker)}
          title="Sayt ichidagi maqolaga havola"
        >
          <FileSearch className="w-4 h-4" />
        </button>

        <label className={`${btnCls(false)} cursor-pointer inline-flex items-center gap-1`} title="Rasm yuklash">
          <Upload className="w-4 h-4" />
          <input type="file" accept="image/*" onChange={uploadImage} className="hidden" disabled={uploading} />
        </label>
        <button type="button" onClick={addImageByUrl} className={btnCls(false)} title="URL orqali rasm">
          <ImageIcon className="w-4 h-4" />
        </button>
        <button type="button" onClick={addYoutube} className={btnCls(false)} title="Video joylashtirish">
          <YoutubeIcon className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
          className={btnCls(editor.isActive("table"))}
          title="Jadval qo‘shish"
        >
          <TableIcon className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-[#DFD8C8] dark:bg-[#283344] mx-1" />

        <button type="button" onClick={() => editor.chain().focus().undo().run()} className={btnCls(false)} title="Bekor qilish">
          <Undo className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().redo().run()} className={btnCls(false)} title="Qaytarish">
          <Redo className="w-4 h-4" />
        </button>
      </div>

      {mediaErr && <div className="px-4 py-2 text-xs text-red-500 bg-red-950/10">{mediaErr}</div>}

      {showInternalPicker && (
        <div className="p-3 bg-[#FAF8F4] dark:bg-[#171B22] border-b border-[#DFD8C8] dark:border-[#283344] space-y-2">
          <div className="text-xs font-semibold">Sayt ichidagi maqolaga havola qo‘shish:</div>
          <div className="max-h-36 overflow-y-auto space-y-1">
            {internalArticles.map((art) => (
              <button
                key={art.id}
                type="button"
                onClick={() => {
                  editor
                    .chain()
                    .focus()
                    .insertContent(`<a href="/maqola/${art.slug}">${art.title}</a>`)
                    .run();
                  setShowInternalPicker(false);
                }}
                className="block w-full text-left text-xs px-2.5 py-1.5 hover:bg-[#C5A15B]/20 border border-transparent hover:border-[#C5A15B]"
              >
                {art.title}
              </button>
            ))}
          </div>
        </div>
      )}

      <EditorContent editor={editor} />
    </div>
  );
}
