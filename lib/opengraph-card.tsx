type OpenGraphCardProps = {
  eyebrow: string;
  headline: string;
  subline: string;
};

const MAX_HEADLINE = 88;
const MAX_SUBLINE = 140;

export function truncateOgText(text: string, max: number) {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1).trimEnd()}…`;
}

/** JSX for `next/og` ImageResponse (system fonts only — no `next/font`). */
export function OpenGraphCard({ eyebrow, headline, subline }: OpenGraphCardProps) {
  const title = truncateOgText(headline, MAX_HEADLINE);
  const lead = truncateOgText(subline, MAX_SUBLINE);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: "linear-gradient(160deg, #000030 0%, #000068 55%, #00004d 100%)",
        color: "#ffffff",
        fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
      }}
    >
      <div
        style={{
          fontSize: 26,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          opacity: 0.88,
          fontWeight: 600,
        }}
      >
        {eyebrow}
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            display: "flex",
            maxWidth: 1000,
            fontSize: title.length > 60 ? 44 : 52,
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 28,
            maxWidth: 900,
            fontSize: 26,
            lineHeight: 1.38,
            color: "rgba(255,255,255,0.84)",
          }}
        >
          {lead}
        </div>
      </div>
      <div style={{ fontSize: 22, opacity: 0.55, letterSpacing: "0.06em" }}>www.opensarl.com</div>
    </div>
  );
}

export const openGraphImageSize = { width: 1200, height: 630 } as const;
export const openGraphImageContentType = "image/png";