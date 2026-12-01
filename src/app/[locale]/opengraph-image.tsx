import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { WEBSITE_TYPES } from "@/config/pricing";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Corner Sites: websites for small businesses";

/*
  The image renderer shapes Arabic correctly but doesn't reorder MIXED-direction text, so each line is given as
  single-direction pieces. Arabic pieces are placed right to left with flex-direction: row-reverse.
*/
const COPY = {
  en: {
    title: ["I make websites for", "small businesses."],
    line: (p: string) => ["Fixed prices from", p, "·", "You deal with me directly"],
  },
  ar: {
    title: ["أصمم مواقع", "للأعمال الصغيرة"],
    line: (p: string) => ["أسعار ثابتة تبدأ من", p, "·", "تتعامل معي مباشرة"],
  },
};

/** The preview image shown when the site is shared on WhatsApp, Instagram, X or LinkedIn. */
export default async function OpenGraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = locale === "ar" ? "ar" : "en";
  const rtl = lang === "ar";
  const dir = join(process.cwd(), "src/assets/fonts");
  const [archivo, inter, arabic] = await Promise.all([
    readFile(join(dir, "archivo-800.woff")),
    readFile(join(dir, "inter-500.woff")),
    readFile(join(dir, "plex-arabic-700.woff")),
  ]);
  const cheapest = `$${Math.min(...WEBSITE_TYPES.map((t) => t.price))}`;
  const c = COPY[lang];
  const row = { display: "flex", flexDirection: rtl ? "row-reverse" : "row", gap: rtl ? 9 : 10 } as const;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: rtl ? "flex-end" : "flex-start",
        background: "#141414",
        color: "#f1efe9",
        padding: "72px 80px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: "Archivo", fontSize: 34 }}>
        <svg width="44" height="44" viewBox="0 0 24 24" aria-hidden="true">
          <rect
            x="2.5"
            y="2.5"
            width="19"
            height="19"
            rx="4"
            fill="none"
            stroke="#f1efe9"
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
        Corner Sites
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: rtl ? "flex-end" : "flex-start",
          fontFamily: rtl ? "Plex Arabic" : "Archivo",
          fontSize: rtl ? 88 : 92,
          lineHeight: rtl ? 1.3 : 1.02,
          letterSpacing: rtl ? 0 : -3,
        }}
      >
        {c.title.map((line) =>
          rtl ? (
            // One flex item per word, placed right to left, so the order never depends on the renderer.
            <div key={line} style={{ display: "flex", flexDirection: "row-reverse", gap: 22 }}>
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
        <div style={{ ...row, fontFamily: rtl ? "Plex Arabic" : "Inter", fontSize: 30, color: "#b9b6ad" }}>
          {(rtl ? c.line(cheapest).flatMap((p) => p.split(" ")) : c.line(cheapest)).map((piece) => (
            <div
              key={piece}
              style={piece.startsWith("$") ? { display: "flex", fontFamily: "Inter" } : { display: "flex" }}
            >
              {piece}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", width: 120, height: 12, background: "#2448ff", borderRadius: 6 }} />
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Archivo", data: archivo, weight: 800, style: "normal" },
        { name: "Inter", data: inter, weight: 500, style: "normal" },
        { name: "Plex Arabic", data: arabic, weight: 700, style: "normal" },
      ],
    },
  );
}
