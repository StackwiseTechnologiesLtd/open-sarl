"use client";

import {
  canQuickViewMailAsset,
  displayMailAssetName,
  getMailAssetUiKind,
  isMailAttachmentRow,
  isMailGalleryImage,
  type MailAssetUiKind,
} from "@/lib/mail/asset-ui";
import type { MailAttachment } from "@/lib/mail/attachments";
import { formatFileSize, SEND_MAX_FILE_BYTES } from "@/lib/mail/attachments";
import type { MailUiCopy } from "@/lib/mail/ui-copy";
import {
  Download,
  File,
  FileImage,
  FileVideo,
  Mic,
  Paperclip,
  Upload,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

export type ComposeAttachmentDraft = {
  id: string;
  filename: string;
  mimeType: string;
  contentBase64: string;
  size: number;
};

type AttachmentItem = ComposeAttachmentDraft | MailAttachment;

function itemId(item: AttachmentItem, index: number): string {
  return "id" in item && item.id ? item.id : `${item.filename}-${item.size}-${index}`;
}

function mediaDataUrl(item: AttachmentItem): string | null {
  if (!item.contentBase64) return null;
  const mime = item.mimeType || "application/octet-stream";
  return `data:${mime};base64,${item.contentBase64}`;
}

function kindLabel(copy: MailUiCopy, kind: MailAssetUiKind): string {
  if (kind === "pdf") return copy.assetKindPdf;
  if (kind === "image") return copy.assetKindImage;
  if (kind === "video") return copy.assetKindVideo;
  if (kind === "audio") return copy.assetKindAudio;
  return copy.assetKindFile;
}

type MailAttachmentViewProps = {
  copy: MailUiCopy;
  items: AttachmentItem[];
  variant?: "compose" | "read";
  onRemove?: (id: string) => void;
  onUploadFiles?: (files: FileList) => void | Promise<void>;
  disabled?: boolean;
  uploading?: boolean;
  maxBytes?: number;
  accept?: string;
  fileInputRef?: RefObject<HTMLInputElement | null>;
  /** When false, only a hidden file input is rendered (paperclip / programmatic pick). */
  showDropZone?: boolean;
  /** Images use list rows with a thumbnail chip instead of a separate gallery. */
  imageRows?: boolean;
  className?: string;
};

export function MailAttachmentView({
  copy,
  items,
  variant = "compose",
  onRemove,
  onUploadFiles,
  disabled = false,
  uploading = false,
  maxBytes = SEND_MAX_FILE_BYTES,
  accept = ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.png,.jpg,.jpeg,.gif,.webp,.txt,.csv,.zip",
  fileInputRef,
  showDropZone = false,
  imageRows = false,
  className = "",
}: MailAttachmentViewProps) {
  const inputId = useId();
  const internalInputRef = useRef<HTMLInputElement>(null);
  const inputRef = fileInputRef ?? internalInputRef;
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState<{ item: AttachmentItem; index: number } | null>(null);

  const needsHiddenInput = variant === "compose" && onUploadFiles;
  const showDrop = showDropZone && needsHiddenInput;
  const maxLabel = formatFileSize(maxBytes);

  const listAssets = imageRows
    ? items
    : items.filter((a) => isMailAttachmentRow({ mimeType: a.mimeType, filename: a.filename }));
  const galleryImages =
    imageRows ? [] : items.filter((a) => isMailGalleryImage({ mimeType: a.mimeType, filename: a.filename }));

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files?.length || disabled || uploading || !onUploadFiles) return;
      void onUploadFiles(files);
    },
    [disabled, onUploadFiles, uploading],
  );

  if (!items.length && !needsHiddenInput) return null;

  const hiddenInput = needsHiddenInput ? (
    <input
      ref={inputRef}
      id={inputId}
      type="file"
      className="admin-mail-file-input-hidden"
      tabIndex={-1}
      multiple
      disabled={disabled || uploading}
      accept={accept}
      onChange={(e) => {
        handleFiles(e.target.files);
        e.target.value = "";
      }}
    />
  ) : null;

  if (!items.length) return hiddenInput;

  return (
    <div className={`admin-mail-file-picker admin-mail-file-picker--${variant} ${className}`.trim()}>
      {hiddenInput}
      {showDrop ? (
        <>
          <label
            htmlFor={disabled || uploading ? undefined : inputId}
            className={`admin-mail-file-drop ${dragOver ? "admin-mail-file-drop--active" : ""} ${
              disabled ? "admin-mail-file-drop--disabled" : ""
            }`.trim()}
            onDragEnter={(e) => {
              e.preventDefault();
              if (!disabled) setDragOver(true);
            }}
            onDragOver={(e) => {
              e.preventDefault();
              if (!disabled) setDragOver(true);
            }}
            onDragLeave={(e) => {
              if (e.currentTarget.contains(e.relatedTarget as Node)) return;
              setDragOver(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFiles(e.dataTransfer.files);
            }}
            aria-disabled={disabled}
          >
            <span className="admin-mail-file-drop-icon" aria-hidden>
              <Upload className="h-[1.375rem] w-[1.375rem]" strokeWidth={1.75} />
            </span>
            <p className="admin-mail-file-drop-title">
              {uploading ? copy.attachUploading : copy.attachDropTitle}
            </p>
            <p className="admin-mail-file-drop-hint">
              {copy.attachFiles} · {maxLabel}
            </p>
          </label>
        </>
      ) : null}

      {galleryImages.length > 0 ? (
        <ul className="admin-mail-file-gallery" aria-label={copy.assetKindImage}>
          {galleryImages.map((a, index) => {
            const src = mediaDataUrl(a);
            const id = itemId(a, index);
            return (
              <li key={id} className="admin-mail-file-gallery-item">
                {onRemove && "id" in a ? (
                  <button
                    type="button"
                    className="admin-mail-file-gallery-remove"
                    aria-label={copy.removeAttachment}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemove(a.id);
                    }}
                  >
                    ×
                  </button>
                ) : null}
                <button
                  type="button"
                  className="admin-mail-file-gallery-open"
                  onClick={() => src && setPreview({ item: a, index })}
                  disabled={!src}
                  aria-label={`${copy.attachPreview} ${a.filename}`}
                >
                  {src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={src} alt="" className="admin-mail-file-gallery-media" loading="lazy" />
                  ) : (
                    <span className="admin-mail-file-gallery-fallback">
                      <FileImage className="h-6 w-6" strokeWidth={1.75} />
                    </span>
                  )}
                  <span className="admin-mail-file-gallery-size">{formatFileSize(a.size)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      {listAssets.length > 0 ? (
        <>
          {variant === "compose" ? (
            <p className="admin-mail-file-section-label">{copy.attachmentsHeading}</p>
          ) : null}
          <ul className="admin-mail-file-list">
            {listAssets.map((a, index) => (
              <AttachmentRow
                key={itemId(a, index)}
                copy={copy}
                item={a}
                variant={variant}
                onRemove={onRemove && "id" in a ? () => onRemove(a.id) : undefined}
                onQuickView={() => setPreview({ item: a, index })}
              />
            ))}
          </ul>
        </>
      ) : null}

      {preview ? (
        <QuickViewModal copy={copy} item={preview.item} onClose={() => setPreview(null)} />
      ) : null}
    </div>
  );
}

function AttachmentRow({
  copy,
  item,
  variant,
  onRemove,
  onQuickView,
}: {
  copy: MailUiCopy;
  item: AttachmentItem;
  variant: "compose" | "read";
  onRemove?: () => void;
  onQuickView: () => void;
}) {
  const kind = getMailAssetUiKind(item.mimeType);
  const name = displayMailAssetName(item.filename);
  const href = mediaDataUrl(item);
  const canPreview = href && canQuickViewMailAsset(item.mimeType);

  if (kind === "audio" && href) {
    return (
      <li className="admin-mail-file-row admin-mail-file-row--audio">
        <span className="admin-mail-file-row-icon admin-mail-file-row-icon--chip" aria-hidden>
          <Mic className="h-4 w-4" strokeWidth={1.75} />
        </span>
        <AudioInline src={href} title={item.filename} onOpen={onQuickView} />
        <span className="admin-mail-file-row-actions-divider" aria-hidden />
        <RowActions
          copy={copy}
          href={href}
          filename={item.filename}
          onRemove={onRemove}
          onQuickView={canPreview ? onQuickView : undefined}
        />
        {variant === "read" && !href ? (
          <span className="admin-mail-file-row-muted">{copy.attachmentNotStored}</span>
        ) : null}
      </li>
    );
  }

  return (
    <li className={`admin-mail-file-row admin-mail-file-row--${kind}`}>
      <RowLeading kind={kind} href={href} />
      <div className="admin-mail-file-row-main">
        {canPreview ? (
          <button type="button" className="admin-mail-file-row-name-btn" title={item.filename} onClick={onQuickView}>
            {name}
          </button>
        ) : (
          <span className="admin-mail-file-row-name" title={item.filename}>
            {name}
          </span>
        )}
      </div>
      <span className="admin-mail-file-row-size">{formatFileSize(item.size)}</span>
      <span className="admin-mail-file-row-actions-divider" aria-hidden />
      <RowActions
        copy={copy}
        href={href}
        filename={item.filename}
        onRemove={onRemove}
        onQuickView={canPreview ? onQuickView : undefined}
      />
      {variant === "read" && !href ? (
        <span className="admin-mail-file-row-muted">{copy.attachmentNotStored}</span>
      ) : null}
    </li>
  );
}

function RowActions({
  copy,
  href,
  filename,
  onRemove,
  onQuickView,
}: {
  copy: MailUiCopy;
  href: string | null;
  filename: string;
  onRemove?: () => void;
  onQuickView?: () => void;
}) {
  return (
    <div className="admin-mail-file-row-actions">
      {href ? (
        <a
          className="admin-mail-file-row-action"
          href={href}
          download={filename}
          aria-label={copy.attachDownload}
        >
          <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
        </a>
      ) : onQuickView ? (
        <button type="button" className="admin-mail-file-row-action" aria-label={copy.attachPreview} onClick={onQuickView}>
          <File className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      ) : null}
      {onRemove ? (
        <button type="button" className="admin-mail-file-row-action admin-mail-file-row-remove" aria-label={copy.removeAttachment} onClick={onRemove}>
          <X className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      ) : null}
    </div>
  );
}

function RowLeading({ kind, href }: { kind: MailAssetUiKind; href: string | null }) {
  if (kind === "image" && href) {
    return (
      <span className="admin-mail-file-row-icon admin-mail-file-row-icon--thumb" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={href} alt="" />
      </span>
    );
  }
  return (
    <span className="admin-mail-file-row-icon admin-mail-file-row-icon--chip" aria-hidden>
      <RowIcon kind={kind} />
    </span>
  );
}

function RowIcon({ kind }: { kind: MailAssetUiKind }) {
  if (kind === "pdf") return <Paperclip className="h-4 w-4" strokeWidth={1.75} />;
  if (kind === "image") return <FileImage className="h-4 w-4" strokeWidth={1.75} />;
  if (kind === "audio") return <Mic className="h-4 w-4" strokeWidth={1.75} />;
  if (kind === "video") return <FileVideo className="h-4 w-4" strokeWidth={1.75} />;
  return <File className="h-4 w-4" strokeWidth={1.75} />;
}

function QuickViewModal({
  copy,
  item,
  onClose,
}: {
  copy: MailUiCopy;
  item: AttachmentItem;
  onClose: () => void;
}) {
  const kind = getMailAssetUiKind(item.mimeType);
  const src = mediaDataUrl(item);
  const title = item.filename;
  const pdfSrc = src && kind === "pdf" ? `${src}#toolbar=0&navpanes=0&scrollbar=1` : null;
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("admin-mail-file-quickview-open");
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      document.body.classList.remove("admin-mail-file-quickview-open");
    };
  }, [onClose]);

  if (!mounted || !src) return null;

  return createPortal(
    <div className="admin-mail-file-quickview" role="dialog" aria-modal="true" aria-label={`${copy.attachPreview} ${title}`}>
      <button type="button" className="admin-mail-file-quickview-backdrop" aria-label={copy.close} onClick={onClose} />
      <div className="admin-mail-file-quickview-panel">
        <header className="admin-mail-file-quickview-header">
          <div className="admin-mail-file-quickview-heading">
            <span className={`admin-mail-file-quickview-kind admin-mail-file-quickview-kind--${kind}`}>
              {kindLabel(copy, kind)}
            </span>
            <span className="admin-mail-file-quickview-title" title={title}>
              {title}
            </span>
            <span className="admin-mail-file-quickview-meta">{formatFileSize(item.size)}</span>
          </div>
          <div className="admin-mail-file-quickview-header-actions">
            <a className="admin-mail-file-quickview-download" href={src} download={item.filename}>
              <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{copy.attachDownload}</span>
            </a>
            <button type="button" className="admin-mail-file-quickview-close" onClick={onClose} aria-label={copy.close}>
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </header>
        <div className={`admin-mail-file-quickview-stage admin-mail-file-quickview-stage--${kind}`}>
          <div className={`admin-mail-file-quickview-canvas admin-mail-file-quickview-canvas--${kind}`}>
            {kind === "pdf" && pdfSrc ? (
              <iframe className="admin-mail-file-quickview-iframe" src={pdfSrc} title={title} />
            ) : null}
            {kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="admin-mail-file-quickview-image" src={src} alt={title} />
            ) : null}
            {kind === "video" ? (
              <video className="admin-mail-file-quickview-video" src={src} controls playsInline preload="metadata" />
            ) : null}
            {kind === "audio" ? (
              <div className="admin-mail-file-quickview-audio-wrap">
                <Mic className="admin-mail-file-quickview-audio-icon h-8 w-8" strokeWidth={1.5} aria-hidden />
                <audio className="admin-mail-file-quickview-audio" src={src} controls preload="metadata" />
              </div>
            ) : null}
            {kind === "file" ? (
              <p className="admin-mail-file-quickview-fallback">{copy.attachNoPreview}</p>
            ) : null}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function AudioInline({
  src,
  title,
  onOpen,
}: {
  src: string;
  title: string;
  onOpen: () => void;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const waveRef = useRef<HTMLButtonElement>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  function fmt(sec: number): string {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  const progress = duration > 0 ? Math.min(100, (current / duration) * 100) : 0;

  function seek(clientX: number) {
    const el = waveRef.current;
    const audio = audioRef.current;
    if (!el || !audio || !Number.isFinite(audio.duration)) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    audio.currentTime = x * audio.duration;
  }

  return (
    <div className="admin-mail-file-audio">
      <button type="button" className="admin-mail-file-audio-title" title={title} onClick={onOpen}>
        <span className="admin-mail-file-audio-name">{title}</span>
      </button>
      <span className="admin-mail-file-audio-time admin-mail-file-audio-time--current">{fmt(current)}</span>
      <button
        ref={waveRef}
        type="button"
        className="admin-mail-file-audio-wave"
        style={{ "--admin-mail-audio-progress": `${progress}%` } as CSSProperties}
        aria-label="Seek"
        onClick={(e) => seek(e.clientX)}
      />
      <span className="admin-mail-file-audio-time admin-mail-file-audio-time--total">{fmt(duration)}</span>
      <button
        type="button"
        className="admin-mail-file-audio-play"
        aria-label={playing ? "Pause" : "Play"}
        onClick={() => {
          const el = audioRef.current;
          if (!el) return;
          if (playing) el.pause();
          else void el.play();
        }}
      >
        {playing ? "❚❚" : "▶"}
      </button>
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        className="admin-mail-file-input-hidden"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
      />
    </div>
  );
}