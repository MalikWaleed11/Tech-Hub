import { Archivo, IBM_Plex_Sans_Arabic, Inter } from "next/font/google";

// next/font downloads these at build time and serves them from this site: no Google requests at runtime,
// no layout shift (size-adjusted fallbacks), no flash of invisible text.
export const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
  preload: false,
});

export const fontVariables = `${archivo.variable} ${inter.variable} ${plexArabic.variable}`;
