"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { BrandedDocumentBlocks } from "@/components/branded-document-blocks";
import { OpenDocumentSheet } from "@/components/open-document-sheet";
import type { TextBlock } from "@/lib/branded-document-model";
import { STATIONERY_A4_PX } from "@/lib/stationery-pdf-export";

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

  const pages: TextBlock[][] = [];
  let current: TextBlock[] = [];

  for (const block of blocks) {
    const trial = [...current, block];
    if (!fits(trial) && current.length > 0) {
      const last = current[current.length - 1];
      const prev = current[current.length - 2];
      const lead =
        last?.kind === "p" && prev?.kind === "h"
          ? current.slice(-2)
          : last?.kind === "h"
            ? current.slice(-1)
            : [];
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
  const [pages, setPages] = useState<TextBlock[][]>(() => [blocks]);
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

    // flushSync cannot run inside the layout effect itself.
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
      {pages.map((pageBlocks, index) => (
        <OpenDocumentSheet key={`${sectionKey}-${index}`} variant="letter" bodyClassName={bodyClassName}>
          <BrandedDocumentBlocks blocks={pageBlocks} />
        </OpenDocumentSheet>
      ))}
    </>
  );
}