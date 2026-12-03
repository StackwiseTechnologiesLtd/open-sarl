"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminDashboardBar } from "@/components/admin/admin-dashboard-bar";
import { MailAttachmentChips } from "@/components/admin/mail/mail-attachment-chips";
import { MailComposeDialog } from "@/components/admin/mail/mail-compose-dialog";
import { useAdminMailAuth } from "@/lib/admin/use-admin-mail-auth";
import type { Dictionary, Locale } from "@/lib/i18n";
import { mailUiCopy, type MailUiCopy } from "@/lib/mail/ui-copy";
import type { MailFolder, MailMessage, MailTemplate } from "@/lib/mail/types";
import { mailFolders } from "@/lib/mail/types";
import { contactEmail } from "@/lib/site";
import { useMediaMinWidth } from "@/lib/mail/use-media-min-width";

type MobilePane = "folders" | "list" | "read";

type FolderCounts = Record<MailFolder, number>;

function formatWhen(iso: string, locale: Locale): string {
  try {
    return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function formatListTime(iso: string, locale: Locale): string {
  try {
    return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function senderLabel(m: MailMessage): string {
  return m.direction === "in" ? m.from : m.to[0] ?? contactEmail;
}

function displayNameFromEmail(address: string): string {
  const local = address.split("@")[0] ?? address;
  return local.replace(/[._-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function MailApp({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const copy = mailUiCopy[locale];
  const returnPath = `/${locale}/admin/mail`;
  const { authReady, authed } = useAdminMailAuth(locale, returnPath);
  const isDesktop = useMediaMinWidth(1024);

  const [folder, setFolder] = useState<MailFolder>("inbox");
  const [counts, setCounts] = useState<FolderCounts | null>(null);
  const [items, setItems] = useState<MailMessage[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<MailMessage | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [mobilePane, setMobilePane] = useState<MobilePane>("list");
  const [composeOpen, setComposeOpen] = useState(false);
  const [replyContext, setReplyContext] = useState<{ to?: string; subject?: string; html?: string }>({});
  const [templates, setTemplates] = useState<MailTemplate[]>([]);
  const [query, setQuery] = useState("");
  const [listRefreshing, setListRefreshing] = useState(false);

  const loadFolder = useCallback(async (targetFolder: MailFolder) => {
    const res = await fetch(`/api/admin/mail/messages?folder=${targetFolder}`, { credentials: "include" });
    if (!res.ok) {
      setLoadError(true);
      return null;
    }
    setLoadError(false);
    const data = (await res.json()) as { items: MailMessage[]; counts?: FolderCounts };
    setItems(data.items);
    if (data.counts) setCounts(data.counts);
    return data;
  }, []);

  const refreshList = useCallback(() => {
    void loadFolder(folder);
  }, [folder, loadFolder]);

  const refreshFolder = useCallback(async () => {
    if (listRefreshing) return;
    setListRefreshing(true);
    try {
      await loadFolder(folder);
      if (selectedId) {
        const res = await fetch(`/api/admin/mail/messages/${selectedId}`, { credentials: "include" });
        if (res.ok) {
          const data = (await res.json()) as { message: MailMessage };
          setSelected(data.message);
        }
      }
    } finally {
      setListRefreshing(false);
    }
  }, [folder, listRefreshing, loadFolder, selectedId]);

  useEffect(() => {
    if (!authed) return;
    let cancelled = false;
    void (async () => {
      const data = await loadFolder(folder);
      if (cancelled || !data) return;
      setSelectedId((prev) => {
        if (prev && data.items.some((m) => m.id === prev)) return prev;
        if (isDesktop && data.items[0]) return data.items[0].id;
        return null;
      });
      if (!isDesktop) {
        setSelected(null);
        setMobilePane("list");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authed, folder, loadFolder, isDesktop]);

  useEffect(() => {
    if (!authed) return;
    let cancelled = false;
    void fetch("/api/admin/mail/templates", { credentials: "include" })
      .then((r) => r.json())
      .then((d: { items: MailTemplate[] }) => {
        if (!cancelled) setTemplates(d.items ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, [authed]);

  const activeMessage = selectedId && selected?.id === selectedId ? selected : null;
  const listPreview = useMemo(
    () => (selectedId ? (items.find((m) => m.id === selectedId) ?? null) : null),
    [items, selectedId],
  );
  const displayMessage = activeMessage ?? listPreview;
  const detailLoading = Boolean(selectedId && !activeMessage);

  useEffect(() => {
    if (!authed || !selectedId) return;
    let cancelled = false;
    void (async () => {
      const res = await fetch(`/api/admin/mail/messages/${selectedId}`, { credentials: "include" });
      if (cancelled || !res.ok) return;
      const data = (await res.json()) as { message: MailMessage };
      setSelected(data.message);
      if (!data.message.isRead) {
        await fetch(`/api/admin/mail/messages/${selectedId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ isRead: true }),
        });
        if (!cancelled) void loadFolder(folder);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authed, selectedId, folder, loadFolder]);

  useEffect(() => {
    if (!composeOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [composeOpen]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (m) =>
        m.subject.toLowerCase().includes(q) ||
        m.snippet.toLowerCase().includes(q) ||
        senderLabel(m).toLowerCase().includes(q),
    );
  }, [items, query]);

  const folderLabel = copy.folders[folder === "unread" ? "unread" : folder];
  const folderCount = counts?.[folder === "unread" ? "unread" : folder] ?? filteredItems.length;

  function openCompose(mode: "new" | "reply" | "forward", source?: MailMessage) {
    setActionError(null);
    if (mode === "reply" && source) {
      setReplyContext({
        to: source.from,
        subject: source.subject.startsWith("Re:") ? source.subject : `Re: ${source.subject}`,
        html: `<p><br></p><blockquote>${source.html || source.text}</blockquote>`,
      });
    } else if (mode === "forward" && source) {
      setReplyContext({
        subject: source.subject.startsWith("Fwd:") ? source.subject : `Fwd: ${source.subject}`,
        html: `<p><br></p><blockquote>${source.html || source.text}</blockquote>`,
      });
    } else {
      setReplyContext({});
    }
    setComposeOpen(true);
  }

  async function archiveMessage() {
    if (!selectedId) return;
    setActionError(null);
    const res = await fetch(`/api/admin/mail/messages/${selectedId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ folder: "archive" }),
    });
    if (!res.ok) {
      setActionError(copy.loadError);
      return;
    }
    setSelectedId(null);
    setSelected(null);
    setMobilePane("list");
    refreshList();
  }

  function onMailSent() {
    setFolder("sent");
    setMobilePane("list");
    void loadFolder("sent");
  }

  if (!authReady) {
    return (
      <div className="admin-mail-shell admin-dashboard">
        <p className="admin-mail-muted">{copy.authChecking}</p>
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="admin-mail-shell admin-dashboard">
        <p className="admin-mail-muted">{copy.unauthorized}</p>
      </div>
    );
  }

  return (
    <div className="admin-mail-shell admin-dashboard">
      <AdminDashboardBar locale={locale} dict={dict} copy={copy} active="mail" />
      <div className="admin-mail-app" data-mobile-pane={mobilePane}>
        <aside className="admin-mail-rail" aria-label={copy.title}>
          <button type="button" className="admin-mail-compose-btn" onClick={() => openCompose("new")}>
            {copy.compose}
          </button>
          <FolderNav
            copy={copy}
            folder={folder}
            counts={counts}
            onSelect={(f) => {
              setFolder(f);
              setSelectedId(null);
              setSelected(null);
              setMobilePane("list");
            }}
          />
        </aside>

        <section className="admin-mail-list" aria-labelledby="admin-mail-list-heading">
          <header className="admin-mail-list-header">
            <div className="admin-mail-list-title-row">
              <div className="admin-mail-list-title-group">
                <h2 id="admin-mail-list-heading">{folderLabel}</h2>
                <span className="admin-mail-count-badge" aria-label={`${folderCount}`}>
                  {folderCount}
                </span>
              </div>
              <div className="admin-mail-list-head-actions">
                <button type="button" className="admin-mail-compose-btn admin-mail-compose-btn--inline" onClick={() => openCompose("new")}>
                  {copy.compose}
                </button>
                <button type="button" className="admin-mail-back admin-mail-mobile-only" onClick={() => setMobilePane("folders")}>
                  {copy.backFolders}
                </button>
                <button
                  type="button"
                  className={`admin-mail-list-refresh${listRefreshing ? " is-spinning" : ""}`}
                  onClick={() => void refreshFolder()}
                  disabled={listRefreshing}
                  aria-label={listRefreshing ? copy.refreshing : copy.refresh}
                  title={copy.refresh}
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
                    <path
                      d="M14.5 9a5.5 5.5 0 1 1-1.6-3.85"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.35"
                      strokeLinecap="round"
                    />
                    <path
                      d="M14.5 4.5V9h-4.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.35"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
            <label className="admin-mail-filter">
              <span className="sr-only">{copy.filter}</span>
              <input
                type="search"
                placeholder={copy.searchPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                enterKeyHint="search"
              />
            </label>
          </header>
          {loadError ? <p className="admin-mail-error">{copy.loadError}</p> : null}
          <ul className="admin-mail-list-items">
            {filteredItems.length === 0 ? (
              <li className="admin-mail-empty">{copy.emptyList}</li>
            ) : (
              filteredItems.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    className={`admin-mail-list-row${selectedId === m.id ? " is-selected" : ""}${m.isRead ? "" : " is-unread"}`}
                    onClick={() => {
                      setSelectedId(m.id);
                      setMobilePane("read");
                    }}
                  >
                    <span className="admin-mail-list-avatar" aria-hidden="true">
                      {displayNameFromEmail(senderLabel(m)).slice(0, 1)}
                    </span>
                    <span className="admin-mail-list-main">
                      <span className="admin-mail-list-top">
                        <span className="admin-mail-list-from">
                          {!m.isRead ? <span className="admin-mail-unread-dot" aria-hidden="true" /> : null}
                          {displayNameFromEmail(senderLabel(m))}
                        </span>
                        <time dateTime={m.createdAt}>{formatListTime(m.createdAt, locale)}</time>
                      </span>
                      <span className="admin-mail-list-subject">{m.subject}</span>
                      <span className="admin-mail-list-snippet">{m.snippet}</span>
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </section>

        <article
          className="admin-mail-read"
          aria-labelledby={displayMessage ? "admin-mail-read-heading" : undefined}
        >
          <header className="admin-mail-read-top">
            <div className="admin-mail-read-mobbar admin-mail-mobile-only">
              <button
                type="button"
                className="admin-mail-read-back"
                onClick={() => setMobilePane("list")}
                aria-label={copy.backList}
              >
                <MailIconChevronLeft />
                <span>{copy.backList}</span>
              </button>
              {displayMessage ? (
                <p className="admin-mail-read-mobtitle" title={displayMessage.subject}>
                  {displayMessage.subject}
                </p>
              ) : null}
            </div>
            {displayMessage ? (
              <div className="admin-mail-read-actions admin-mail-desktop-only" role="toolbar" aria-label={copy.title}>
                <button type="button" className="admin-mail-action is-ghost" onClick={() => openCompose("reply", displayMessage)}>
                  {copy.reply}
                </button>
                <button type="button" className="admin-mail-action is-ghost" onClick={() => openCompose("forward", displayMessage)}>
                  {copy.forward}
                </button>
                <button type="button" className="admin-mail-action is-primary" onClick={() => void archiveMessage()}>
                  {copy.markDone}
                </button>
              </div>
            ) : (
              <p className="admin-mail-read-placeholder admin-mail-desktop-only">{copy.selectMessage}</p>
            )}
          </header>
          {actionError ? <p className="admin-mail-error admin-mail-action-error">{actionError}</p> : null}
          <div className="admin-mail-read-scroll">
            {detailLoading && !displayMessage ? (
              <p className="admin-mail-read-loading">{copy.loadingMessage}</p>
            ) : null}
            {displayMessage ? (
              <>
                <div className="admin-mail-read-intro">
                  <h2 id="admin-mail-read-heading" className="admin-mail-read-subject admin-mail-desktop-only">
                    {displayMessage.subject}
                  </h2>
                  <p className="admin-mail-read-sender">
                    <strong>{displayNameFromEmail(displayMessage.from)}</strong>
                    <span className="admin-mail-read-email">&lt;{displayMessage.from}&gt;</span>
                    <time dateTime={displayMessage.createdAt}>
                      {formatWhen(displayMessage.createdAt, locale)}
                    </time>
                  </p>
                </div>
                {displayMessage.attachments?.length ? (
                  <div className="admin-mail-read-attachments">
                    <p className="admin-mail-read-attachments-label">{copy.attachmentsHeading}</p>
                    <MailAttachmentChips
                      copy={copy}
                      items={displayMessage.attachments}
                      variant="read"
                    />
                  </div>
                ) : null}
                <div
                  className="admin-mail-read-body"
                  dangerouslySetInnerHTML={{
                    __html: displayMessage.html || `<p>${displayMessage.text}</p>`,
                  }}
                />
              </>
            ) : (
              !selectedId ? (
                <p className="admin-mail-read-placeholder admin-mail-mobile-only">{copy.selectMessage}</p>
              ) : null
            )}
          </div>
          {displayMessage ? (
            <footer className="admin-mail-read-footer admin-mail-mobile-only" role="toolbar" aria-label={copy.title}>
              <button
                type="button"
                className="admin-mail-pill"
                onClick={() => openCompose("reply", displayMessage)}
              >
                <MailIconReply />
                <span>{copy.reply}</span>
              </button>
              <button
                type="button"
                className="admin-mail-pill"
                onClick={() => openCompose("forward", displayMessage)}
              >
                <MailIconForward />
                <span>{copy.forward}</span>
              </button>
              <button type="button" className="admin-mail-pill is-accent" onClick={() => void archiveMessage()}>
                <span>{copy.markDone}</span>
              </button>
            </footer>
          ) : null}
        </article>
      </div>

      {composeOpen ? (
        <MailComposeDialog
          key={`${replyContext.to ?? "new"}|${replyContext.subject ?? ""}`}
          copy={copy}
          open
          templates={templates}
          onClose={() => setComposeOpen(false)}
          onSent={onMailSent}
          replyTo={replyContext.to}
          replySubject={replyContext.subject}
          replyBody={replyContext.html}
        />
      ) : null}
    </div>
  );
}

function MailIconChevronLeft() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path
        d="M12 4 6 10l6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MailIconReply() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <path
        d="M9.5 4.5 4 10l5.5 5.5V12h3.5a4.5 4.5 0 0 1 4.5 4.5V17"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MailIconForward() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <path
        d="M4.5 13.5 10 8l-5.5-5.5V6H6a4.5 4.5 0 0 0 4.5 4.5V17"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FolderNav({
  copy,
  folder,
  counts,
  onSelect,
}: {
  copy: MailUiCopy;
  folder: MailFolder;
  counts: FolderCounts | null;
  onSelect: (f: MailFolder) => void;
}) {
  return (
    <nav className="admin-mail-folder-nav">
      <ul className="admin-mail-folder-list">
        {mailFolders.map((f) => (
          <li key={f}>
            <button
              type="button"
              className={folder === f ? "is-active" : undefined}
              onClick={() => onSelect(f)}
            >
              <span>{copy.folders[f]}</span>
              {counts ? <span className="admin-mail-folder-count">{counts[f]}</span> : null}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}