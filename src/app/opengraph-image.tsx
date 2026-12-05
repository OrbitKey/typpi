import { ImageResponse } from "next/og";

export const alt = "Typpi – Learn to text in real Japanese";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Open Graph image for link previews (Slack, Messages, social). */
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f6f9fe",
          padding: 72,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            fontSize: 36,
            fontWeight: 700,
            color: "#242a30",
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: "#e66b50",
              display: "flex",
            }}
          />
          <div style={{ display: "flex" }}>Typpi</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize: 64,
              fontWeight: 700,
              lineHeight: 1.15,
              color: "#242a30",
              letterSpacing: "-1.5px",
              maxWidth: 900,
            }}
          >
            <div style={{ display: "flex" }}>Learn to text in&nbsp;</div>
            <div style={{ display: "flex", color: "#d13e1e" }}>real Japanese</div>
            <div style={{ display: "flex" }}>.</div>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 28,
              color: "#5f6b78",
              maxWidth: 820,
              lineHeight: 1.4,
            }}
          >
            Chat with a friend, your manager or your landlord. Type romaji, pick the right kanji, hit send.
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 22, color: "#5f6b78" }}>
          Free to try · about 3 minutes
        </div>
      </div>
    ),
    { ...size }
  );
}
