import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { LegalPage } from "@/components/site/legal-page";
import { TERMS } from "@/content/legal";
import { alternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const doc = TERMS[locale === "ar" ? "ar" : "en"];
  return { title: doc.title, description: doc.intro.slice(0, 155), alternates: alternates(locale, "/terms") };
}

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const l = locale === "ar" ? "ar" : "en";
  return <LegalPage doc={TERMS[l]} locale={l} />;
}
