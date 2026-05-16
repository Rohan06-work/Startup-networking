import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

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
          justifyContent: "space-between",
          padding: "56px",
          background:
            "linear-gradient(135deg, rgb(8,12,25) 0%, rgb(18,23,38) 45%, rgb(8,12,25) 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: "linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
            }}
          >
            S
          </div>
          <div style={{ fontSize: 30, fontWeight: 700 }}>StartupSync</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.05 }}>
            Real-time network for founders, startups, and hiring.
          </div>
          <div style={{ fontSize: 28, color: "rgba(255,255,255,0.8)" }}>
            Discover. Connect. Build momentum.
          </div>
        </div>

        <div style={{ display: "flex", gap: 16, fontSize: 22, color: "rgba(255,255,255,0.8)" }}>
          <span>Startup Feed</span>
          <span>•</span>
          <span>Founder Graph</span>
          <span>•</span>
          <span>Hiring Pipeline</span>
        </div>
      </div>
    ),
    size
  );
}
