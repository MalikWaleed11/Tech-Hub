import type { Metadata } from "next";

/** The public address, from APP_URL. Used for canonical links, sitemaps and social previews. */
export const SITE_URL = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");

export function localizedPath(locale: string, path: string): string {
  if (locale !== "ar") return path;
  return path === "/" ? "/ar" : `/ar${path}`;
}

/** Canonical URL plus hreflang links for English, Arabic and the default. */
export function alternates(locale: string, path: string): Metadata["alternates"] {
  return {
    canonical: localizedPath(locale, path),
    languages: {
      en: localizedPath("en", path),
      ar: localizedPath("ar", path),
      "x-default": localizedPath("en", path),
    },
  };
}

export function openGraph(locale: string, title: string, description: string): Metadata["openGraph"] {
  return {
    type: "website",
    siteName: "Tech-Hub Launch",
    title,
    description,
    locale: locale === "ar" ? "ar_SA" : "en_US",
    alternateLocale: locale === "ar" ? "en_US" : "ar_SA",
  };
}
