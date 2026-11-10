import type { ReactNode } from "react";
import { letterArt } from "@/lib/brand-export";

/** Official OPEN / OES SARL oval stamp (source: STAMP open.pdf). */
export function CorporateStamp({ className = "" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={letterArt.corporateStamp}
      alt=""
      className={`corporate-stamp ${className}`.trim()}
      decoding="async"
    />
  );
}

/** Signature lines with stamp overlaid (not stacked above). */
export function SignatoryBlock({ children }: { children: ReactNode }) {
  return (
    <div className="signatory-block">
      <CorporateStamp className="corporate-stamp--overlay" />
      <div className="signatory-block__text">{children}</div>
    </div>
  );
}
