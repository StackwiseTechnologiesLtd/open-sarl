"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import {
  CoverSheet,
  CardSheet,
  EnvelopeSheet,
  InvoiceSheet,
  LetterSheet,
  ReceiptSheet,
} from "@/components/brand/specimens";
import {
  downloadBlob,
  loadAssetSvg,
  svgToPngBlob,
  type EnvelopeAssetKind,
} from "@/lib/brand-export";
import { brandGuide, cardBoard, cardIdentity, staffCards, type BrandCopy, type CardPerson } from "@/lib/brand-guide";
import { downloadPdfFromElement } from "@/lib/html2pdf-download";
import { printStationeryStack } from "@/lib/stationery-print";
import type { Locale } from "@/lib/i18n";

const A4 = { width: 794, height: 1123 };
const ENVELOPE_PNG = { width: 3300, height: 1890 };

type SheetKey =
  | "cover-paper"
  | "cover-navy"
  | "letter"
  | "invoice"
  | "receipt"
  | "card-icons"
  | "card-address"
  | "card-back"
  | "card-front"
  | "card-marie-icons"
  | "card-marie-address"
  | "card-marie-front"
  | "card-charles-icons"
  | "card-charles-address"
  | "card-charles-front";

const sheetOrder: SheetKey[] = [
  "cover-paper",
  "cover-navy",
  "letter",
  "invoice",
  "receipt",
  "card-icons",
  "card-address",
  "card-back",
  "card-front",
  "card-marie-icons",
  "card-marie-address",
  "card-marie-front",
  "card-charles-icons",
  "card-charles-address",
  "card-charles-front",
];

const cardFaces: Record<
  Exclude<SheetKey, "cover-paper" | "cover-navy" | "letter" | "invoice" | "receipt">,
  { person: CardPerson; variant: "icons" | "address" | "back" | "front" }
> = {
  "card-icons": { person: cardIdentity, variant: "icons" },
  "card-address": { person: cardIdentity, variant: "address" },
  "card-back": { person: cardIdentity, variant: "back" },
  "card-front": { person: cardIdentity, variant: "front" },
  "card-marie-icons": { person: staffCards[1], variant: "icons" },
  "card-marie-address": { person: staffCards[1], variant: "address" },
  "card-marie-front": { person: staffCards[1], variant: "front" },
  "card-charles-icons": { person: staffCards[2], variant: "icons" },
  "card-charles-address": { person: staffCards[2], variant: "address" },
  "card-charles-front": { person: staffCards[2], variant: "front" },
};

const envelopeKinds: { kind: EnvelopeAssetKind; filename: string }[] = [
  { kind: "envelope-print", filename: "open-envelope-navy-print.png" },
  { kind: "envelope-paper-print", filename: "open-envelope-paper-print.png" },
];

function PrintSheet({
  sheetKey,
  width,
  height,
  children,
}: {
  sheetKey?: SheetKey;
  width: number;
  height: number;
  children: ReactNode;
}) {
  return (
    <div
      className="brand-print-sheet"
      data-print-sheet={sheetKey}
      style={{ width, height }}
    >
      <div className="brand-print-sheet-inner" style={{ width, height }}>{children}</div>
    </div>
  );
}

export function StationeryPrintPack({
  locale,
  labels,
  exportPdfLabel,
  exportPrintLabel,
}: {
  locale: Locale;
  labels: BrandCopy["printPack"];
  exportPdfLabel: string;
  exportPrintLabel: string;
}) {
  const copy = brandGuide[locale];
  const stackRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const run = useCallback(async (task: () => Promise<void>, id: string) => {
    setBusy(id);
    try {
      await task();
    } finally {
      setBusy(null);
    }
  }, []);

  const downloadSheet = useCallback(
    async (key: SheetKey) => {
      const stack = stackRef.current;
      if (!stack) return;
      const sheet = stack.querySelector(`[data-print-sheet="${key}"]`);
      if (!(sheet instanceof HTMLElement)) return;
      await downloadPdfFromElement(sheet, `open-${key}.pdf`, "portrait");
    },
    [],
  );

  const printSheet = useCallback((key: SheetKey) => {
    const stack = stackRef.current;
    if (!stack) return;
    const sheet = stack.querySelector(`[data-print-sheet="${key}"]`);
    if (!(sheet instanceof HTMLElement)) return;
    printStationeryStack(sheet);
  }, []);

  const downloadAllSheets = useCallback(async () => {
    const stack = stackRef.current;
    if (!stack) return;
    await downloadPdfFromElement(stack, `open-stationery-${locale}.pdf`, "portrait");
  }, [locale]);

  const downloadEnvelope = useCallback(async (kind: EnvelopeAssetKind, filename: string) => {
    const svg = await loadAssetSvg(kind, locale);
    const blob = await svgToPngBlob(svg, ENVELOPE_PNG.width, ENVELOPE_PNG.height);
    downloadBlob(filename, blob);
  }, [locale]);

  const downloadAllEnvelopes = useCallback(async () => {
    for (const item of envelopeKinds) {
      await downloadEnvelope(item.kind, item.filename);
    }
  }, [downloadEnvelope]);

  const downloadEverything = useCallback(async () => {
    await downloadAllSheets();
    await downloadAllEnvelopes();
  }, [downloadAllEnvelopes, downloadAllSheets]);

  const sheetLabels: Record<SheetKey, string> = labels.sheets;

  return (
    <div className="print-pack">
      <div className="print-pack-actions">
        <button type="button" disabled={busy !== null} onClick={() => void run(downloadEverything, "all")}>
          {busy === "all" ? "…" : labels.downloadAll}
        </button>
        <button type="button" disabled={busy !== null} onClick={() => void run(downloadAllSheets, "a4")}>
          {busy === "a4" ? "…" : labels.downloadAllA4}
        </button>
        <button type="button" disabled={busy !== null} onClick={() => void run(downloadAllEnvelopes, "env")}>
          {busy === "env" ? "…" : labels.downloadAllEnvelopes}
        </button>
      </div>
      <ul className="print-pack-list">
        {sheetOrder.map((key) => (
          <li key={key} className="print-pack-item">
            <span className="print-pack-item-label">{sheetLabels[key]}</span>
            <div className="print-pack-item-actions">
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => void run(() => downloadSheet(key), key)}
              >
                {exportPdfLabel}
              </button>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => void run(() => Promise.resolve(printSheet(key)), `${key}-print`)}
              >
                {exportPrintLabel}
              </button>
            </div>
          </li>
        ))}
        {envelopeKinds.map((item) => (
          <li key={item.kind}>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void run(() => downloadEnvelope(item.kind, item.filename), item.kind)}
            >
              {item.kind.includes("paper") ? labels.envelopePaper : labels.envelopeNavy}
            </button>
          </li>
        ))}
      </ul>

      <div className="brand-print-offscreen" aria-hidden="true">
        <div ref={stackRef} className="brand-print-stack">
          <PrintSheet sheetKey="cover-paper" width={A4.width} height={A4.height}>
            <CoverSheet />
          </PrintSheet>
          <PrintSheet sheetKey="cover-navy" width={A4.width} height={A4.height}>
            <CoverSheet navy />
          </PrintSheet>
          <PrintSheet sheetKey="letter" width={A4.width} height={A4.height}>
            <LetterSheet copy={copy} />
          </PrintSheet>
          <PrintSheet sheetKey="invoice" width={A4.width} height={A4.height}>
            <InvoiceSheet copy={copy} locale={locale} />
          </PrintSheet>
          <PrintSheet sheetKey="receipt" width={A4.width} height={A4.height}>
            <ReceiptSheet copy={copy} locale={locale} />
          </PrintSheet>
          {(Object.keys(cardFaces) as (keyof typeof cardFaces)[]).map((key) => (
            <PrintSheet key={key} sheetKey={key} width={cardBoard.width} height={cardBoard.height}>
              <CardSheet copy={copy} variant={cardFaces[key].variant} person={cardFaces[key].person} />
            </PrintSheet>
          ))}
        </div>
        <div className="brand-print-stack">
          <PrintSheet width={1100} height={630}>
            <EnvelopeSheet label={copy.envelopeTitle} variant="navy" showWindow />
          </PrintSheet>
          <PrintSheet width={1100} height={630}>
            <EnvelopeSheet label={copy.envelopeTitle} variant="paper" showWindow />
          </PrintSheet>
        </div>
      </div>
    </div>
  );
}
