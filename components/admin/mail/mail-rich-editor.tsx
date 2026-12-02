"use client";

import { createContext, useContext, useEffect, useId, useState, type ReactNode } from "react";
import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import type { MailUiCopy } from "@/lib/mail/ui-copy";

const MailEditorContext = createContext<Editor | null>(null);

function useMailEditor(): Editor | null {
  return useContext(MailEditorContext);
}

function MailEditorToolbar({
  copy,
  className,
  onLinkOpenChange,
}: {
  copy: MailUiCopy;
  className?: string;
  onLinkOpenChange?: (open: boolean) => void;
}) {
  const editor = useMailEditor();
  const linkFieldId = useId();
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");

  if (!editor) return null;

  function setLinkPanel(open: boolean) {
    setLinkOpen(open);
    onLinkOpenChange?.(open);
  }

  function openLinkEditor() {
    const prev = editor.getAttributes("link").href as string | undefined;
    setLinkUrl(prev ?? "https://");
    setLinkPanel(true);
  }

  function applyLink() {
    const url = linkUrl.trim();
    if (!url) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      const href = /^https?:\/\//i.test(url) ? url : `https://${url}`;
      editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    }
    setLinkPanel(false);
    editor.chain().focus().run();
  }

  function removeLink() {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    setLinkPanel(false);
  }

  return (
    <>
      <div className={className ?? "admin-mail-editor-toolbar"} role="toolbar" aria-label={copy.editorToolbar}>
        <button
          type="button"
          className="admin-mail-editor-tool"
          title={copy.editorBold}
          aria-label={copy.editorBold}
          aria-pressed={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <strong>B</strong>
        </button>
        <button
          type="button"
          className="admin-mail-editor-tool"
          title={copy.editorItalic}
          aria-label={copy.editorItalic}
          aria-pressed={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <em>I</em>
        </button>
        <button
          type="button"
          className="admin-mail-editor-tool"
          title={copy.editorUnderline}
          aria-label={copy.editorUnderline}
          aria-pressed={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <span className="admin-mail-editor-underline">U</span>
        </button>
        <span className="admin-mail-editor-divider" aria-hidden="true" />
        <button
          type="button"
          className="admin-mail-editor-tool"
          title={copy.editorLink}
          aria-label={copy.editorLink}
          aria-pressed={editor.isActive("link")}
          aria-expanded={linkOpen}
          onClick={openLinkEditor}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path
              d="M6.5 10.5 9.5 7.5m-4-1.5L8.1 3.9a2 2 0 1 1 2.8 2.8L5.3 12.3a2 2 0 1 1-2.8-2.8L6.5 6.5"
              stroke="currentColor"
              strokeWidth="1.25"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <button
          type="button"
          className="admin-mail-editor-tool"
          title={copy.editorList}
          aria-label={copy.editorList}
          aria-pressed={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <circle cx="2.5" cy="4" r="1" fill="currentColor" />
            <circle cx="2.5" cy="8" r="1" fill="currentColor" />
            <circle cx="2.5" cy="12" r="1" fill="currentColor" />
            <path d="M5 4h10M5 8h10M5 12h10" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      {linkOpen ? (
        <div className="admin-mail-editor-linkbar" role="group" aria-label={copy.editorLink}>
          <label className="sr-only" htmlFor={linkFieldId}>
            {copy.editorLinkUrl}
          </label>
          <input
            id={linkFieldId}
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              }
              if (e.key === "Escape") {
                e.preventDefault();
                setLinkPanel(false);
              }
            }}
          />
          <button type="button" className="admin-mail-editor-link-apply" onClick={applyLink}>
            {copy.editorLinkApply}
          </button>
          <button type="button" className="admin-mail-editor-link-remove" onClick={removeLink}>
            {copy.editorLinkRemove}
          </button>
        </div>
      ) : null}
    </>
  );
}

export function MailRichEditor({
  copy,
  html,
  onChange,
  showToolbar = false,
  toolbarClassName,
  composeFields,
  onEditorReady,
}: {
  copy: MailUiCopy;
  html: string;
  onChange: (next: string) => void;
  showToolbar?: boolean;
  toolbarClassName?: string;
  composeFields?: ReactNode;
  onEditorReady?: (editor: Editor) => void;
}) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      Underline,
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: copy.composeBodyPlaceholder }),
    ],
    content: html,
    editorProps: {
      attributes: {
        class: "admin-mail-editor-prose",
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  useEffect(() => {
    if (editor) onEditorReady?.(editor);
  }, [editor, onEditorReady]);

  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    if (html !== current) {
      editor.commands.setContent(html, { emitUpdate: false });
    }
  }, [editor, html]);

  if (!editor) return null;

  const isCompose = Boolean(composeFields);

  return (
    <MailEditorContext.Provider value={editor}>
      <div className={`admin-mail-editor${isCompose ? " admin-mail-editor--compose" : ""}`}>
        {isCompose ? (
          <>
            {showToolbar ? (
              <div className="admin-mail-compose-format-dock">
                <MailEditorToolbar copy={copy} className="admin-mail-editor-toolbar admin-mail-editor-toolbar--chrome" />
              </div>
            ) : null}
            {composeFields}
            <div className="admin-mail-compose-editor-scroll">
              <EditorContent editor={editor} />
            </div>
          </>
        ) : (
          <>
            {showToolbar ? <MailEditorToolbar copy={copy} className={toolbarClassName} /> : null}
            <EditorContent editor={editor} />
          </>
        )}
      </div>
    </MailEditorContext.Provider>
  );
}