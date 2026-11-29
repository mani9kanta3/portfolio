import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

const BG = "#1b1918";
const INK = "#f5f1ec";
const MUTED = "#8f8b88";
const ACCENT = "#e05a0f";
const RULE = "#524944";

/** The share card: dark theme, one accent, square corners, flush left. */
export function ogCard({
  kicker,
  title,
  line,
  stats,
}: {
  kicker: string;
  title: string;
  line: string;
  stats: { value: string; label: string }[];
}) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: BG, color: INK }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "34px 64px",
            borderBottom: `3px solid ${RULE}`,
            fontSize: 30,
            fontWeight: 800,
          }}
        >
          <div style={{ display: "flex" }}>
            manikanta<span style={{ color: ACCENT }}>.</span>tech
          </div>
          <div style={{ display: "flex", fontSize: 18, letterSpacing: 4, color: MUTED }}>HYDERABAD · INDIA</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "48px 64px 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 20, letterSpacing: 5, color: ACCENT }}>
            <div style={{ width: 12, height: 12, background: ACCENT }} />
            {kicker.toUpperCase()}
          </div>
          <div style={{ display: "flex", fontSize: title.length > 22 ? 76 : 92, fontWeight: 800, letterSpacing: -4, lineHeight: 1, marginTop: 26 }}>
            {title}
          </div>
          <div style={{ display: "flex", fontSize: 28, color: MUTED, marginTop: 22, maxWidth: 980, lineHeight: 1.35 }}>{line}</div>
        </div>
        <div style={{ display: "flex", borderTop: `3px solid ${RULE}` }}>
          {stats.map((s, i) => (
            <div
              key={s.label}
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                padding: "24px 64px",
                borderLeft: i ? `3px solid ${RULE}` : "none",
              }}
            >
              <div style={{ display: "flex", fontSize: 46, fontWeight: 800, letterSpacing: -2, color: i === 0 ? ACCENT : INK }}>
                {s.value}
              </div>
              <div style={{ display: "flex", fontSize: 16, letterSpacing: 3, color: MUTED, marginTop: 6 }}>
                {s.label.toUpperCase()}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    OG_SIZE
  );
}
