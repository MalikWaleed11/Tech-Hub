import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { buttonClass } from "@/components/ui/button";
import { ExternalIcon } from "@/components/ui/icons";
import { PROJECTS } from "@/config/projects";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { alternates } from "@/lib/seo";

/**
 * Case study for a REAL project from src/config/projects.ts. With no real projects, no pages exist
 * (every /work/... address is a 404), so the site never shows invented work.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => PROJECTS.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = PROJECTS.find((x) => x.slug === slug);
  if (!p) return {};
  const l = locale === "ar" ? "ar" : "en";
  return { title: p.name, description: p.summary[l], alternates: alternates(locale, `/work/${slug}`) };
}

export default async function CaseStudy({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const p = PROJECTS.find((x) => x.slug === slug);
  if (!p) notFound();
  const l = locale === "ar" ? "ar" : "en";
  const t = await getTranslations("work");
  const tn = await getTranslations("nav");
  return (
    <>
      <SiteHeader onHome={false} />
      <main id="main" tabIndex={-1} className="container-page max-w-4xl py-14 outline-none sm:py-20">
        <p className="eyebrow">
          {t("real")} · {p.kind[l]} · {p.launched}
        </p>
        <h1 className="mt-3 text-5xl">{p.name}</h1>
        <p className="mt-5 max-w-[60ch] text-xl text-ink-2">{p.summary[l]}</p>
        {/* biome-ignore lint/performance/noImgElement: real project screenshots are plain files in /public */}
        <img
          src={p.image}
          alt={p.imageAlt[l]}
          className="mt-10 w-full rounded-xl border border-line shadow-2"
        />
        <div className="mt-12 grid gap-10 sm:grid-cols-3">
          {[
            [l === "ar" ? "التحدي" : "Challenge", p.challenge[l]],
            [l === "ar" ? "ما بنيته" : "What I built", p.solution[l]],
            [l === "ar" ? "النتيجة" : "Result", p.result[l]],
          ].map(([h, body]) => (
            <section key={h} className="flex flex-col gap-2">
              <h2 className="text-xl">{h}</h2>
              <p className="text-ink-2">{body}</p>
            </section>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap gap-3">
          {p.url ? (
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass({ variant: "secondary" })}
            >
              {p.url.replace(/^https?:\/\//, "")} <ExternalIcon size={16} />
            </a>
          ) : null}
          <Link href="/order/website" className={buttonClass()}>
            {tn("order")}
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
