"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminTopBar } from "@/components/admin/admin-top-bar";
import { AdminSignOutButton } from "@/components/admin-sign-out-button";
import { MailComposeDialog } from "@/components/admin/mail/mail-compose-dialog";
import { adminLoginPath } from "@/lib/admin-routes";
import type { Dictionary, Locale } from "@/lib/i18n";
import { mailUiCopy, type MailUiCopy } from "@/lib/mail/ui-copy";
import type { MailFolder, MailMessage, MailTemplate } from "@/lib/mail/types";
import { mailFolders } from "@/lib/mail/types";
import { contactEmail } from "@/lib/site";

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
  const router = useRouter();

  const [authReady, setAuthReady] = useState(false);
  const [authed, setAuthed] = useState(false);

  const [folder, setFolder] = useState<MailFolder>("inbox");
  const [counts, setCounts] = useState<FolderCounts | null>(null);
  const [items, setItems] = useState<MailMessage[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<MailMessage | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [mobilePane, setMobilePane] = useState<MobilePane>("list");
  const [composeOpen, setComposeOpen] = useState(false);
  const [replyContext, setReplyContext] = useState<{ to?: string; subject?: string; html?: string }>({});
  const [templates, setTemplates] = useState<MailTemplate[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/admin/session");
      const data = (await res.json()) as { authenticated?: boolean };
      setAuthed(Boolean(data.authenticated));
      setAuthReady(true);
      if (!data.authenticated) router.replace(adminLoginPath(locale, `/${locale}/admin/mail`));
    })();
  }, [locale, router]);

  useEffect(() => {
    if (!authed) return;
    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/admin/mail/messages?folder=${folder}`);
      if (cancelled) return;
      if (!res.ok) {
        setLoadError(true);
        return;
      }
      setLoadError(false);
      const data = (await res.json()) as { items: MailMessage[]; counts?: FolderCounts };
      setItems(data.items);
      if (data.counts) setCounts(data.counts);
      if (data.items.length && !selectedId) setSelectedId(data.items[0].id);
      else if (selectedId && !data.items.some((m) => m.id === selectedId)) {
        setSelectedId(data.items[0]?.id ?? null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authed, folder, selectedId]);

  useEffect(() => {
    if (!authed) return;
    let cancelled = false;
    void fetch("/api/admin/mail/templates")
      .then((r) => r.json())
      .then((d: { items: MailTemplate[] }) => {
        if (!cancelled) setTemplates(d.items ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, [authed]);

  useEffect(() => {
    if (!authed || !selectedId) return;
    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/admin/mail/messages/${selectedId}`);
      if (cancelled || !res.ok) return;
      const data = (await res.json()) as { message: MailMessage };
      setSelected(data.message);
      if (!data.message.isRead) {
        await fetch(`/api/admin/mail/messages/${selectedId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isRead: true }),
        });
        if (!cancelled) {
          const listRes = await fetch(`/api/admin/mail/messages?folder=${folder}`);
          if (listRes.ok) {
            const listData = (await listRes.json()) as { items: MailMessage[]; counts?: FolderCounts };
            setItems(listData.items);
            if (listData.counts) setCounts(listData.counts);
          }
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authed, selectedId, folder]);

  const refreshList = () => {
    void fetch(`/api/admin/mail/messages?folder=${folder}`)
      .then((r) => r.json())
      .then((data: { items: MailMessage[]; counts?: FolderCounts }) => {
        setItems(data.items);
        if (data.counts) setCounts(data.counts);
      });
  };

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
    await fetch(`/api/admin/mail/messages/${selectedId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folder: "archive" }),
    });
    setSelectedId(null);
    setSelected(null);
    setMobilePane("list");
    refreshList();
  }

  if (!authReady) {
    return (
      <div className="admin-mail-shell">
        <p className="admin-mail-muted">{copy.authChecking}</p>
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="admin-mail-shell">
        <p className="admin-mail-muted">{copy.unauthorized}</p>
      </div>
    );
  }

  return (
    <div className="admin-mail-shell">
      <div className="admin-mail-app" data-mobile-pane={mobilePane}>
        <aside className="admin-mail-rail" aria-label={copy.title}>
          <AdminTopBar locale={locale} dict={dict} mailCopy={copy} active="mail" layout="rail" />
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
              setMobilePane("list");
            }}
          />
          <div className="admin-mail-rail-foot">
            <AdminSignOutButton locale={locale} dict={dict} className="admin-mail-rail-signout" />
          </div>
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
              <button type="button" className="admin-mail-back lg:hidden" onClick={() => setMobilePane("folders")}>
                {copy.backFolders}
              </button>
            </div>
            <label className="admin-mail-filter">
              <span className="sr-only">{copy.filter}</span>
              <input
                type="search"
                placeholder={copy.searchPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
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

        <article className="admin-mail-read" aria-labelledby="admin-mail-read-heading">
          <header className="admin-mail-read-top">
            <button type="button" className="admin-mail-back lg:hidden" onClick={() => setMobilePane("list")}>
              {copy.backList}
            </button>
            {selected ? (
              <>
                <h2 id="admin-mail-read-heading" className="admin-mail-read-subject">
                  {selected.subject}
                </h2>
                <div className="admin-mail-read-actions">
                  <button type="button" className="admin-mail-action" onClick={() => openCompose("forward", selected)}>
                    {copy.forward}
                  </button>
                  <button type="button" className="admin-mail-action" onClick={() => openCompose("reply", selected)}>
                    {copy.reply}
                  </button>
                  <button type="button" className="admin-mail-action is-primary" onClick={() => void archiveMessage()}>
                    {copy.markDone}
                  </button>
                </div>
              </>
            ) : (
              <h2 id="admin-mail-read-heading" className="admin-mail-read-subject admin-mail-read-subject--empty">
                {copy.selectMessage}
              </h2>
            )}
          </header>
          {selected ? (
            <>
              <div className="admin-mail-read-sender">
                <strong>{displayNameFromEmail(selected.from)}</strong>
                <span className="admin-mail-read-email">&lt;{selected.from}&gt;</span>
                <time dateTime={selected.createdAt}>{formatWhen(selected.createdAt, locale)}</time>
              </div>
              <div
                className="admin-mail-read-body"
                dangerouslySetInnerHTML={{ __html: selected.html || `<p>${selected.text}</p>` }}
              />
            </>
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
          onSent={refreshList}
          replyTo={replyContext.to}
          replySubject={replyContext.subject}
          replyBody={replyContext.html}
        />
      ) : null}
    </div>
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
