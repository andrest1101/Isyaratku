import { ImageResponse } from "next/og";

import { siteConfig } from "@/config/site";
import { landingContent } from "@/content/id/landing";

// Nilai warna mengikuti token di src/app/globals.css karena ImageResponse
// tidak membaca CSS variable.
const palette = {
  bg: "#060c1f",
  surface: "#0d1733",
  border: "#1f2e5e",
  ink: "#0a1634",
  paper: "#f6f3ec",
  onInk: "#f3f1ea",
  muted: "#a5b0d0",
  signal: "#ffc83d",
  onSignal: "#0a1634",
} as const;

export const alt = landingContent.og.imageAlt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        padding: 64,
        backgroundColor: palette.bg,
        color: palette.onInk,
        fontFamily: "sans-serif",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          backgroundImage:
            "radial-gradient(circle at 84% 18%, rgba(255, 200, 61, 0.22), transparent 42%)",
        }}
      />

      <span
        style={{
          position: "absolute",
          top: 28,
          left: 28,
          width: 44,
          height: 44,
          borderTop: `4px solid ${palette.signal}`,
          borderLeft: `4px solid ${palette.signal}`,
          display: "flex",
        }}
      />
      <span
        style={{
          position: "absolute",
          top: 28,
          right: 28,
          width: 44,
          height: 44,
          borderTop: `4px solid ${palette.signal}`,
          borderRight: `4px solid ${palette.signal}`,
          display: "flex",
        }}
      />
      <span
        style={{
          position: "absolute",
          bottom: 28,
          left: 28,
          width: 44,
          height: 44,
          borderBottom: `4px solid ${palette.signal}`,
          borderLeft: `4px solid ${palette.signal}`,
          display: "flex",
        }}
      />
      <span
        style={{
          position: "absolute",
          bottom: 28,
          right: 28,
          width: 44,
          height: 44,
          borderBottom: `4px solid ${palette.signal}`,
          borderRight: `4px solid ${palette.signal}`,
          display: "flex",
        }}
      />

      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 58,
              height: 58,
              borderRadius: 16,
              backgroundColor: palette.signal,
              color: palette.onSignal,
              fontSize: 26,
              fontWeight: 800,
            }}
          >
            IK
          </div>
          <div style={{ display: "flex", fontSize: 38, fontWeight: 800, letterSpacing: -1 }}>
            {siteConfig.name}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "10px 22px",
            borderRadius: 999,
            border: `2px solid ${palette.signal}`,
            color: palette.signal,
            fontSize: 20,
            letterSpacing: 4,
            textTransform: "uppercase",
          }}
        >
          {landingContent.og.badge}
        </div>
      </div>

      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 32,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 690, gap: 18 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 72,
              fontWeight: 800,
              lineHeight: 0.98,
              letterSpacing: -2.5,
            }}
          >
            <div style={{ display: "flex", color: palette.onInk }}>
              {landingContent.hero.titleLead}
            </div>
            <div style={{ display: "flex", color: palette.signal, fontStyle: "italic" }}>
              {landingContent.hero.titleEmphasis}
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 27, lineHeight: 1.4, color: palette.muted }}>
            {landingContent.og.subtitle}
          </div>
        </div>

        <div
          style={{
            position: "relative",
            display: "flex",
            width: 360,
            height: 300,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 8,
              top: 26,
              width: 190,
              height: 236,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 28,
              border: `4px solid ${palette.border}`,
              backgroundColor: palette.surface,
              color: palette.signal,
              fontSize: 150,
              fontWeight: 800,
              transform: "rotate(-9deg)",
            }}
          >
            B
          </div>
          <div
            style={{
              position: "absolute",
              right: 18,
              bottom: 6,
              width: 214,
              height: 262,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 28,
              border: `4px solid ${palette.ink}`,
              backgroundColor: palette.signal,
              color: palette.onSignal,
              fontSize: 176,
              fontWeight: 800,
              boxShadow: `10px 10px 0 0 ${palette.paper}`,
              transform: "rotate(5deg)",
            }}
          >
            A
          </div>
        </div>
      </div>

      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontSize: 23,
            color: palette.onInk,
          }}
        >
          <span
            style={{
              display: "flex",
              width: 12,
              height: 12,
              borderRadius: 999,
              backgroundColor: palette.signal,
            }}
          />
          {landingContent.og.footerNote}
        </div>
        <div style={{ display: "flex", fontSize: 21, letterSpacing: 2, color: palette.muted }}>
          {siteConfig.tagline}
        </div>
      </div>
    </div>,
    size,
  );
}
