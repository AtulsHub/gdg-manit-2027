import { ImageResponse } from "next/og";
import { eventConfig } from "@/config";

export const runtime = "edge";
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
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background:
            "radial-gradient(circle at 82% 20%, rgba(139,92,246,0.38), transparent 46%), radial-gradient(circle at 18% 82%, rgba(59,130,246,0.34), transparent 45%), #040711",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{ display: "flex", gap: "6px" }}>
            <div style={{ width: 12, height: 12, borderRadius: 99, background: "#4285F4" }} />
            <div style={{ width: 12, height: 12, borderRadius: 99, background: "#EA4335" }} />
            <div style={{ width: 12, height: 12, borderRadius: 99, background: "#FBBC05" }} />
            <div style={{ width: 12, height: 12, borderRadius: 99, background: "#34A853" }} />
          </div>
          <span style={{ fontSize: 24, color: "#cbd5e1", letterSpacing: 1 }}>
            {eventConfig.communityName}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: 960 }}>
          <div
            style={{
              fontSize: 68,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: -2,
              color: "#f8fafc",
            }}
          >
            {eventConfig.title}
          </div>
          <div style={{ fontSize: 30, color: "#93c5fd" }}>
            {eventConfig.subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(148,163,184,0.22)",
            paddingTop: "24px",
            fontSize: 22,
            color: "#94a3b8",
          }}
        >
          <span>{eventConfig.collegeName ?? "College Community Workshop"}</span>
          <span>Hands-on • Live Demos • Autonomous Agents</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
