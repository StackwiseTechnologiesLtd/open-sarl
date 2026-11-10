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
