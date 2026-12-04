import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Same mark as app/icon.svg, at home-screen size. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#1b1918" }}>
        <svg width="180" height="180" viewBox="0 0 32 32">
          <path
            d="M5.5 25V12.5M5.5 15.5c0-2.4 1.6-3.5 3.6-3.5s3.4 1.1 3.4 3.5V25M12.5 15.5c0-2.4 1.6-3.5 3.6-3.5s3.4 1.1 3.4 3.5V25"
            fill="none"
            stroke="#f5f1ec"
            strokeWidth="3"
            strokeLinecap="square"
          />
          <rect x="22.5" y="20.5" width="4.5" height="4.5" fill="#e05a0f" />
          <rect x="0" y="29.5" width="32" height="2.5" fill="#e05a0f" />
        </svg>
      </div>
    ),
    size
  );
}
