import { ImageResponse } from "next/og";

export const alt = "OPEN SARL";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px 80px",
          background: "linear-gradient(160deg, #000030 0%, #000068 55%, #00004d 100%)",
          color: "#ffffff",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: "0.28em", textTransform: "uppercase", opacity: 0.85 }}>
          OPEN SARL
        </div>
        <div style={{ marginTop: 24, maxWidth: 880, fontSize: 52, fontWeight: 700, lineHeight: 1.08, letterSpacing: "-0.02em" }}>
          Infrastructure advisory & engineering
        </div>
        <div style={{ marginTop: 28, maxWidth: 760, fontSize: 26, lineHeight: 1.35, color: "rgba(255,255,255,0.82)" }}>
          Kinshasa · DRC & Central Africa · public & private infrastructure
        </div>
      </div>
    ),
    { ...size },
  );
}