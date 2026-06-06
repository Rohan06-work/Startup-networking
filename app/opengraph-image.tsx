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
            "radial-gradient(circle at 18% 12%, rgba(37,99,235,0.16), transparent 34%), radial-gradient(circle at 84% 22%, rgba(244,114,86,0.18), transparent 30%), linear-gradient(135deg, #fbf7ef 0%, #eef4ff 100%)",
          color: "#111827",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              background: "#2563eb",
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
            The modern startup network for founders and builders.
          </div>
          <div style={{ fontSize: 28, color: "#475569" }}>
            Discover companies. Meet founders. Hire builders.
          </div>
        </div>

        <div style={{ display: "flex", gap: 16, fontSize: 22, color: "#64748b" }}>
          <span>Startup Discovery</span>
          <span>•</span>
          <span>Founder Network</span>
          <span>•</span>
          <span>Hiring</span>
        </div>
      </div>
    ),
    size
  );
}
