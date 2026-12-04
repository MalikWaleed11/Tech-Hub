import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Page not found · Tech-Hub Launch",
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <main className="container-page flex min-h-dvh flex-col items-start justify-center gap-6 py-24">
          <p className="eyebrow">404</p>
          <h1 className="max-w-[18ch] text-4xl">This page doesn&apos;t exist.</h1>
          <p className="max-w-[48ch] text-lg text-ink-2">
            The link may be old or mistyped. Everything I offer is on the home page.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="/"
              className="inline-flex min-h-12 items-center rounded-md bg-accent px-5 font-semibold text-accent-ink hover:bg-accent-hover"
            >
              Go to the home page
            </a>
            <a
              href="/ar"
              lang="ar"
              className="inline-flex min-h-12 items-center rounded-md px-5 font-semibold"
            >
              الصفحة الرئيسية
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
