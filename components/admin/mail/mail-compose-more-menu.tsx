"use client";

import { isBuiltinSignatureId } from "@/lib/mail/signature-ids";
import type { MailTemplate } from "@/lib/mail/types";
import type { MailUiCopy } from "@/lib/mail/ui-copy";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";

type PanelMode = "list" | "edit" | "create";

export function MailComposeMoreMenu({
  copy,
  open,
  anchorRef,
  onClose,
  templates,
  signatures,
  onApplyTemplate,
  onApplySignature,
  onTemplatesChanged,
}: {
  copy: MailUiCopy;
  open: boolean;
  anchorRef: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  templates: MailTemplate[];
  signatures: MailTemplate[];
  onApplyTemplate: (t: MailTemplate) => void;
  onApplySignature: (t: MailTemplate) => void;
  onTemplatesChanged: () => void | Promise<void>;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; maxHeight: number } | null>(null);
  const [mode, setMode] = useState<PanelMode>("list");
  const [editId, setEditId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftHtml, setDraftHtml] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const placePanel = useCallback(() => {
    const el = anchorRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const gap = 8;
    const panelWidth = 288;
    const maxH = 340;
    let left = Math.max(12, rect.right - panelWidth);
    left = Math.min(left, window.innerWidth - panelWidth - 12);
    const spaceBelow = window.innerHeight - rect.bottom - gap - 12;
    const spaceAbove = rect.top - gap - 12;
    let top: number;
    let maxHeight: number;
    const preferAbove = rect.top > window.innerHeight * 0.42;
    if (preferAbove && spaceAbove >= 140) {
      maxHeight = Math.min(maxH, spaceAbove);
      top = Math.max(12, rect.top - gap - maxHeight);
    } else if (spaceBelow >= 140 && spaceBelow >= spaceAbove) {
      top = rect.bottom + gap;
      maxHeight = Math.min(maxH, spaceBelow);
    } else {
      maxHeight = Math.min(maxH, Math.max(spaceAbove, spaceBelow));
      top =
        spaceAbove >= spaceBelow
          ? Math.max(12, rect.top - gap - maxHeight)
          : rect.bottom + gap;
    }
    setPos({ top, left, maxHeight });
  }, [anchorRef]);

  useLayoutEffect(() => {
    if (!open) return;
    placePanel();
    window.addEventListener("resize", placePanel);
    window.addEventListener("scroll", placePanel, true);
    return () => {
      window.removeEventListener("resize", placePanel);
      window.removeEventListener("scroll", placePanel, true);
    };
  }, [open, placePanel]);

  const closePanel = useCallback(() => {
    setMode("list");
    setEditId(null);
    setFormError(null);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    document.body.classList.add("admin-mail-compose-more-open");
    return () => {
      document.body.classList.remove("admin-mail-compose-more-open");
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(ev: KeyboardEvent) {
      if (ev.key === "Escape") closePanel();
    }
    function onPointer(ev: MouseEvent) {
      const t = ev.target as Node;
      if (anchorRef.current?.contains(t)) return;
      if (panelRef.current?.contains(t)) return;
      closePanel();
    }
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open, anchorRef, closePanel]);

  function startCreate() {
    setEditId(null);
    setDraftTitle("");
    setDraftHtml(`<p>Cordialement,</p>`);
    setFormError(null);
    setMode("create");
  }

  function startEdit(sig: MailTemplate) {
    setEditId(sig.id);
    setDraftTitle(sig.title);
    setDraftHtml(sig.html);
    setFormError(null);
    setMode("edit");
  }

  async function saveSignature() {
    setBusy(true);
    setFormError(null);
    const url = editId ? `/api/admin/mail/signatures/${editId}` : "/api/admin/mail/signatures";
    const method = editId ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ title: draftTitle, html: draftHtml }),
    });
    setBusy(false);
    if (!res.ok) {
      setFormError(copy.sendError);
      return;
    }
    await onTemplatesChanged();
    setMode("list");
  }

  async function removeSignature(id: string) {
    if (!window.confirm(copy.signatureDeleteConfirm)) return;
    setBusy(true);
    const res = await fetch(`/api/admin/mail/signatures/${id}`, { method: "DELETE", credentials: "include" });
    setBusy(false);
    if (!res.ok) return;
    await onTemplatesChanged();
    if (editId === id) setMode("list");
  }

  async function restoreDefault(id: string) {
    setBusy(true);
    await fetch(`/api/admin/mail/signatures/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ restore: true }),
    });
    setBusy(false);
    await onTemplatesChanged();
    setMode("list");
  }

  if (!mounted || !open || !pos) return null;

  return createPortal(
    <div className="admin-mail-compose-more-layer" data-mail-compose-more-portal>
      <button
        type="button"
        className="admin-mail-compose-more-scrim"
        aria-label={copy.composeMoreClose}
        onClick={closePanel}
      />
      <div
        ref={panelRef}
        className="admin-mail-compose-more-menu admin-mail-compose-more-menu--portal"
      role="dialog"
      aria-modal="true"
      aria-label={copy.composeMore}
      style={{ top: pos.top, left: pos.left, maxHeight: pos.maxHeight }}
    >
      <header className="admin-mail-compose-more-head">
        <span className="admin-mail-compose-more-head-title">{copy.composeMore}</span>
        <button type="button" className="admin-mail-compose-more-close" onClick={closePanel} aria-label={copy.composeMoreClose}>
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </header>

      {mode === "list" ? (
        <div className="admin-mail-compose-more-body">
          {templates.length > 0 ? (
            <section className="admin-mail-compose-more-section">
              <p className="admin-mail-compose-more-heading">{copy.templates}</p>
              <ul>
                {templates.map((t) => (
                  <li key={t.id}>
                    <button type="button" onClick={() => onApplyTemplate(t)}>
                      {t.title}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="admin-mail-compose-more-section">
            <div className="admin-mail-compose-more-section-bar">
              <p className="admin-mail-compose-more-heading">{copy.signatures}</p>
              <button type="button" className="admin-mail-compose-more-add" onClick={startCreate} disabled={busy}>
                <Plus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
                <span>{copy.signatureAdd}</span>
              </button>
            </div>
            <ul className="admin-mail-compose-more-sigs">
              {signatures.map((sig) => (
                <li key={sig.id} className="admin-mail-compose-more-sig-row">
                  <button type="button" className="admin-mail-compose-more-sig-apply" onClick={() => onApplySignature(sig)}>
                    {sig.title}
                  </button>
                  <div className="admin-mail-compose-more-sig-actions">
                    <button type="button" aria-label={copy.signatureEdit} title={copy.signatureEdit} onClick={() => startEdit(sig)} disabled={busy}>
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                    <button type="button" aria-label={copy.signatureDelete} title={copy.signatureDelete} onClick={() => void removeSignature(sig.id)} disabled={busy}>
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : (
        <form
          className="admin-mail-compose-more-form"
          onSubmit={(e) => {
            e.preventDefault();
            void saveSignature();
          }}
        >
          <label className="admin-mail-compose-more-field">
            <span>{copy.signatureName}</span>
            <input value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)} required disabled={busy} />
          </label>
          <label className="admin-mail-compose-more-field">
            <span>{copy.signatureHtml}</span>
            <textarea value={draftHtml} onChange={(e) => setDraftHtml(e.target.value)} rows={6} required disabled={busy} />
          </label>
          {formError ? <p className="admin-mail-compose-more-error">{formError}</p> : null}
          <div className="admin-mail-compose-more-form-actions">
            {editId && isBuiltinSignatureId(editId) ? (
              <button type="button" className="admin-mail-compose-more-secondary" onClick={() => void restoreDefault(editId)} disabled={busy}>
                {copy.signatureRestoreDefault}
              </button>
            ) : null}
            <button type="button" className="admin-mail-compose-more-secondary" onClick={() => setMode("list")} disabled={busy}>
              {copy.signatureCancel}
            </button>
            <button type="submit" className="admin-mail-compose-more-primary" disabled={busy}>
              {copy.signatureSave}
            </button>
          </div>
        </form>
      )}
      </div>
    </div>,
    document.body,
  );
}