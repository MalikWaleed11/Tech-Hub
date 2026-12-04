import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { WEBSITE_TYPES } from "@/config/pricing";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Tech-Hub Launch: a website as good as your business";

/*
  The image renderer shapes Arabic correctly but doesn't reorder MIXED-direction text, so each line is given as
  single-direction pieces. Arabic pieces are placed right to left with flex-direction: row-reverse.
*/
const COPY = {
  en: {
    title: ["A website as good", "as your business."],
    line: (p: string) => ["FIXED PRICES FROM", p, "·", "YOU DEAL WITH ME DIRECTLY"],
  },
  ar: {
    title: ["موقع يليق", "بنشاطك التجاري"],
    line: (p: string) => ["أسعار ثابتة تبدأ من", p, "·", "تتعامل معي مباشرة"],
  },
};

const PAPER = "#f5f4f0";
const INK = "#111111";
const MUTED = "#6b6a65";

/** The preview image shown when the site is shared on WhatsApp, Instagram, X or LinkedIn. */
export default async function OpenGraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = locale === "ar" ? "ar" : "en";
  const rtl = lang === "ar";
  const dir = join(process.cwd(), "src/assets/fonts");
  const [plex, mono, arabic] = await Promise.all([
    readFile(join(dir, "plex-sans-300.woff")),
    readFile(join(dir, "plex-mono-400.woff")),
    readFile(join(dir, "plex-arabic-300.woff")),
  ]);
  const cheapest = `$${Math.min(...WEBSITE_TYPES.map((t) => t.price))}`;
  const c = COPY[lang];
  const row = { display: "flex", flexDirection: rtl ? "row-reverse" : "row", gap: rtl ? 10 : 14 } as const;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: rtl ? "flex-end" : "flex-start",
        background: PAPER,
        color: INK,
        padding: "68px 80px 64px",
        // A faint hairline grid, as behind the site's closing call to action
        backgroundImage:
          "linear-gradient(to right, rgba(17,17,17,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,17,17,0.04) 1px, transparent 1px)",
        backgroundSize: "56px 56px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: rtl ? "row-reverse" : "row",
          alignItems: "center",
          gap: 16,
          fontFamily: "Plex Mono",
          fontSize: 22,
          letterSpacing: 4,
          color: MUTED,
        }}
      >
        <svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true">
          <rect
            x="2.5"
            y="2.5"
            width="19"
            height="19"
            rx="4"
            fill="none"
            stroke={INK}
            strokeOpacity="0.4"
            strokeWidth="1.75"
          />
          <path
            d="M7 15.5V8.25C7 7.56 7.56 7 8.25 7h7.25"
            fill="none"
            stroke="#2448ff"
            strokeWidth="2.75"
            strokeLinecap="round"
          />
        </svg>
        TECH-HUB LAUNCH
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: rtl ? "flex-end" : "flex-start",
          fontFamily: rtl ? "Plex Arabic" : "Plex Sans",
          fontSize: rtl ? 96 : 104,
          lineHeight: rtl ? 1.3 : 1.02,
          letterSpacing: rtl ? 0 : -4,
        }}
      >
        {c.title.map((line) =>
          rtl ? (
            // One flex item per word, placed right to left, so the order never depends on the renderer.
            <div key={line} style={{ display: "flex", flexDirection: "row-reverse", gap: 26 }}>
              {line.split(" ").map((w) => (
                <div key={w} style={{ display: "flex" }}>
                  {w}
                </div>
              ))}
            </div>
          ) : (
            <div key={line} style={{ display: "flex" }}>
              {line}
            </div>
          ),
        )}
      </div>
      <div
        style={{
          display: "flex",
          width: "100%",
          alignItems: "center",
          justifyContent: "space-between",
          flexDirection: rtl ? "row-reverse" : "row",
        }}
      >
        <div
          style={{
            ...row,
            fontFamily: rtl ? "Plex Arabic" : "Plex Mono",
            fontSize: rtl ? 30 : 22,
            letterSpacing: rtl ? 0 : 3,
            color: MUTED,
          }}
        >
          {(rtl ? c.line(cheapest).flatMap((p) => p.split(" ")) : c.line(cheapest)).map((piece) => (
            <div
              key={piece}
              style={
                piece.startsWith("$") ? { display: "flex", fontFamily: "Plex Mono" } : { display: "flex" }
              }
            >
              {piece}
            </div>
          ))}
        </div>
        <div
          style={{
            display: "flex",
            width: 180,
            height: 6,
            borderRadius: 3,
            backgroundImage: "linear-gradient(90deg, #2448ff, #7d93ff 40%, #e8913a)",
          }}
        />
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Plex Sans", data: plex, weight: 300, style: "normal" },
        { name: "Plex Mono", data: mono, weight: 400, style: "normal" },
        { name: "Plex Arabic", data: arabic, weight: 300, style: "normal" },
      ],
    },
  );
}
