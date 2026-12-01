import { getTranslations } from "next-intl/server";
import { buttonClass } from "@/components/ui/button";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import { BrowserFrame, EmberDesktop, EmberMobile, PhoneFrame } from "./concept-sites";

export async function Hero() {
  const t = await getTranslations("hero");
  const tc = await getTranslations("common");
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden bg-deep text-on-deep">
      {/* Faint column guides: the grid every page is built on */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.05] [background-image:linear-gradient(to_right,var(--on-deep)_1px,transparent_1px)] [background-size:calc((min(100vw,1240px)-2*var(--gutter))/6)_100%] [background-position:center] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />
      <div className="container-page relative pt-[clamp(40px,7vw,96px)]">
        <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end">
          <div className="flex flex-col gap-5">
            <p className="text-sm font-semibold text-on-deep-2">{t("eyebrow")}</p>
            <h1
              id="hero-title"
              className="max-w-[14ch] text-[clamp(2.625rem,1.5rem+4.6vw,5.25rem)] font-extrabold leading-[1]"
            >
              {t("title")}
            </h1>
          </div>
          <div className="flex flex-col gap-7 lg:pb-2">
            <p className="max-w-[46ch] text-lg text-on-deep-2">{t("pitch")}</p>
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <Link
                  href="/order/website"
                  className={buttonClass({ size: "lg", className: "w-full sm:w-auto" })}
                >
                  {t("cta")}
                  <ArrowRightIcon size={19} className="flip-rtl" />
                </Link>
                <a
                  href="#mockup"
                  className="inline-flex min-h-11 items-center font-semibold text-on-deep underline decoration-on-deep/35 decoration-1 underline-offset-[6px] transition hover:decoration-on-deep"
                >
                  {t("secondary")}
                </a>
              </div>
              <ul className="flex flex-col gap-2 text-sm text-on-deep-2 sm:flex-row sm:flex-wrap sm:gap-x-5">
                {(["assure1", "assure2", "assure3"] as const).map((k) => (
                  <li key={k} className="flex items-center gap-2">
                    <CheckIcon size={16} strokeWidth={2.4} className="shrink-0 text-[#8fa0ff]" />
                    {t(k)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <figure className="relative mt-[clamp(44px,6vw,80px)]" aria-label={t("sceneLabel")}>
          {/* The sample site is in English, so the scene keeps its English layout in Arabic too:
              mirrored, the phone would cover the sample's headline instead of its photo. */}
          <div
            dir="ltr"
            className="relative mr-[clamp(56px,16%,220px)] translate-y-[3%] sm:translate-y-[4%]"
            aria-hidden="true"
          >
            <BrowserFrame
              url="emberandsalt.com"
              className="rounded-b-none"
              tag={
                <span className="rounded-[0.5cqw] bg-[#141414] px-[1cqw] py-[0.3cqw] font-sans text-[max(10px,1.05cqw)] font-semibold text-white">
                  {tc("concept")}
                </span>
              }
            >
              <EmberDesktop />
            </BrowserFrame>
          </div>
          <div
            dir="ltr"
            aria-hidden="true"
            className="absolute bottom-[-6%] right-0 w-[clamp(118px,21%,250px)] drop-shadow-[0_30px_40px_rgba(0,0,0,0.45)]"
          >
            <PhoneFrame>
              <EmberMobile />
            </PhoneFrame>
          </div>
        </figure>
      </div>
    </section>
  );
}
