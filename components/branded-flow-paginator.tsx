"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { BrandedDocumentBlocks } from "@/components/branded-document-blocks";
import { OpenDocumentSheet } from "@/components/open-document-sheet";
import type { TextBlock } from "@/lib/branded-document-model";
import { STATIONERY_A4_PX } from "@/lib/stationery-pdf-export";

type TableBlock = Extract<TextBlock, { kind: "table" }>;

function trailingLead(blocks: TextBlock[]): TextBlock[] {
  if (blocks.length === 0) return [];
  const last = blocks[blocks.length - 1];
  if (last.kind === "table") {
    const lead: TextBlock[] = [last];
    let i = blocks.length - 2;
    if (i >= 0 && blocks[i]?.kind === "p") {
      lead.unshift(blocks[i]);
      i -= 1;
    }
    if (i >= 0 && blocks[i]?.kind === "h") lead.unshift(blocks[i]);
    return lead;
  }
  if (last.kind === "p") {
    const prev = blocks[blocks.length - 2];
    if (prev?.kind === "h") return blocks.slice(-2);
  }
  if (last.kind === "h") return blocks.slice(-1);
  return [];
}

function splitTableBlock(block: TableBlock, maxRows: number): TableBlock[] {
  if (maxRows <= 0 || block.rows.length <= maxRows) return [block];
  const chunks: TableBlock[] = [];
  for (let i = 0; i < block.rows.length; i += maxRows) {
    chunks.push({
      kind: "table",
      headers: block.headers,
      rows: block.rows.slice(i, i + maxRows),
    });
  }
  return chunks;
}

export function paginateBlocks(blocks: TextBlock[], bodyEl: HTMLElement): TextBlock[][] {
  const maxHeight = bodyEl.clientHeight;
  if (maxHeight <= 0 || blocks.length === 0) return [blocks];

  const mount = document.createElement("div");
  bodyEl.replaceChildren(mount);
  const root = createRoot(mount);

  function fits(trial: TextBlock[]) {
    flushSync(() => {
      root.render(<BrandedDocumentBlocks blocks={trial} />);
    });
    return bodyEl.scrollHeight <= maxHeight + 1;
  }

  function expandOversizedBlock(block: TextBlock): TextBlock[] {
    if (block.kind !== "table" || fits([block])) return [block];
    let lo = 1;
    let hi = block.rows.length;
    let best = 1;
    while (lo <= hi) {
      const mid = Math.ceil((lo + hi) / 2);
      const trial = splitTableBlock(block, mid);
      if (fits(trial)) {
        best = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return splitTableBlock(block, best);
  }

  const expanded: TextBlock[] = [];
  for (const block of blocks) {
    expanded.push(...expandOversizedBlock(block));
  }

  const pages: TextBlock[][] = [];
  let current: TextBlock[] = [];

  for (const block of expanded) {
    const trial = [...current, block];
    if (!fits(trial) && current.length > 0) {
      const lead = trailingLead(current);
      const stay = lead.length ? current.slice(0, -lead.length) : current;
      const carried = [...lead, block];
      if (lead.length > 0 && stay.length > 0 && fits(carried)) {
        pages.push(stay);
        current = carried;
      } else {
        pages.push(current);
        current = [block];
        if (!fits(current)) {
          pages.push(current);
          current = [];
        }
      }
    } else {
      current = trial;
    }
  }

  if (current.length) pages.push(current);

  while (pages.length > 1) {
    const last = pages[pages.length - 1];
    const prev = pages[pages.length - 2];
    const merged = [...prev, ...last];
    const thinLast = last.length <= 3;
    if (thinLast && fits(merged)) {
      pages.splice(-2, 2, merged);
      continue;
    }
    break;
  }

  flushSync(() => {
    root.render(null);
  });
  root.unmount();
  bodyEl.replaceChildren();
  return pages.length ? pages : [blocks];
}

type Props = {
  blocks: TextBlock[];
  bodyClassName: string;
  sectionKey: string;
  onSheetCount?: (count: number) => void;
};

export function BrandedFlowPaginator({ blocks, bodyClassName, sectionKey, onSheetCount }: Props) {
  const [pages, setPages] = useState<TextBlock[][] | null>(null);
  const measureHostRef = useRef<HTMLDivElement>(null);

  const blockSignature = useMemo(
    () =>
      blocks
        .map((b) => {
          if (b.kind === "project") return b.title;
          if ("text" in b && typeof b.text === "string") return b.text.slice(0, 20);
          if (b.kind === "ul" || b.kind === "ol") return b.items.length;
          if (b.kind === "cols") return b.columns.map((c) => c.title).join("+");
          if (b.kind === "table") return b.rows.map((row) => row[0]).join("+");
          return b.kind;
        })
        .join("|"),
    [blocks],
  );

  useLayoutEffect(() => {
    let cancelled = false;

    function measure() {
      const body = measureHostRef.current?.querySelector(".stat-doc-body");
      if (!(body instanceof HTMLElement) || body.clientHeight <= 0) return false;
      const next = paginateBlocks(blocks, body);
      if (cancelled) return true;
      setPages(next);
      onSheetCount?.(next.length);
      return true;
    }

    setPages(null);

    queueMicrotask(() => {
      if (cancelled || measure()) return;
      requestAnimationFrame(() => {
        if (!cancelled) measure();
      });
    });

    return () => {
      cancelled = true;
    };
  }, [blockSignature, blocks, onSheetCount]);

  return (
    <>
      <div
        ref={measureHostRef}
        className="branded-pagination-measure"
        aria-hidden
        style={{
          position: "fixed",
          left: -12000,
          top: 0,
          width: STATIONERY_A4_PX.width,
          height: STATIONERY_A4_PX.height,
          pointerEvents: "none",
          visibility: "hidden",
        }}
      >
        <OpenDocumentSheet variant="letter" bodyClassName={bodyClassName}>
          <span />
        </OpenDocumentSheet>
      </div>
      {pages === null ? (
        <div
          className="doc-sheet doc-stack-page-placeholder"
          aria-busy="true"
          aria-label="Paginating document"
          style={{
            width: `min(210mm, 100%)`,
            aspectRatio: "210 / 297",
            flexShrink: 0,
          }}
        />
      ) : (
        pages.map((pageBlocks, index) => (
          <OpenDocumentSheet
            key={`${sectionKey}-${index}`}
            variant="letter"
            bodyClassName={bodyClassName}
            className="doc-stack-page"
          >
            <BrandedDocumentBlocks blocks={pageBlocks} />
          </OpenDocumentSheet>
        ))
      )}
    </>
  );
}