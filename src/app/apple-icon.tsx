import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** The icon iPhones use when the site is added to the home screen. */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#141414",
      }}
    >
      <svg width="110" height="110" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M7 15.5V8.25C7 7.56 7.56 7 8.25 7h7.25"
          fill="none"
          stroke="#2448ff"
          strokeWidth="2.75"
          strokeLinecap="round"
        />
      </svg>
    </div>,
    size,
  );
}
