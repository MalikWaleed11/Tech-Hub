import { IBM_Plex_Mono, IBM_Plex_Sans, IBM_Plex_Sans_Arabic, Inter_Tight } from "next/font/google";

// next/font downloads these at build time and serves them from this site: no Google requests at runtime,
// no layout shift (size-adjusted fallbacks), no flash of invisible text.

/** Running text, buttons and forms. */
export const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
  display: "swap",
});

/** Headings: IBM Plex Sans in its light weight, large and calm. */
export const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-plex",
  display: "swap",
});

/** Small labels, step numbers and figures. */
export const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
  preload: false,
});

/** Arabic: the same type family as the English headings, so both languages feel like one design. */
export const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-plex-arabic",
  display: "swap",
  preload: false,
});

export const fontVariables = `${interTight.variable} ${plexSans.variable} ${plexMono.variable} ${plexArabic.variable}`;
