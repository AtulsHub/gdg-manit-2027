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
          background: "#F6F3EC",
          color: "#111210",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{ display: "flex", gap: "8px" }}>
            <div style={{ width: 14, height: 14, borderRadius: 99, background: "#1A4BFF" }} />
            <div style={{ width: 14, height: 14, borderRadius: 99, background: "#E6392E" }} />
            <div style={{ width: 14, height: 14, borderRadius: 99, background: "#FFD000" }} />
            <div style={{ width: 14, height: 14, borderRadius: 99, background: "#00A859" }} />
          </div>
          <span style={{ fontSize: 24, fontWeight: 700, color: "#111210" }}>
            {eventConfig.communityName}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: "#1A4BFF", letterSpacing: 4 }}>
            {eventConfig.subtitle}
          </div>
          <div style={{ fontSize: 108, fontWeight: 700, lineHeight: 0.95, letterSpacing: -4 }}>
            {eventConfig.title}
          </div>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              background: "#FFD000",
              color: "#111210",
              padding: "10px 22px",
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: 2,
            }}
          >
            {eventConfig.badgeText}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #111210",
            paddingTop: "22px",
            fontSize: 22,
            fontWeight: 600,
            color: "#262924",
          }}
        >
          <span>Saturday, 16 January 2027 · 12:00 PM – 4:00 PM IST</span>
          <span>MANIT Bhopal (subject to approval)</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
