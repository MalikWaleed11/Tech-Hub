import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Badge, Card, EmptyState, Skeleton, Stepper } from "@/components/ui/display";
import { SearchIcon } from "@/components/ui/icons";
import { Price } from "@/components/ui/price";
import { StatusPill } from "@/components/ui/status-pill";
import { ORDER_STATUSES } from "@/core/order-status";
import { Playground } from "./playground";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const colours = [
  ["bg", "Page"],
  ["band", "Bands"],
  ["surface", "Cards"],
  ["raised", "Dialogs"],
  ["sunken", "Wells"],
  ["ink", "Text"],
  ["ink-2", "Secondary text"],
  ["ink-3", "Hints"],
  ["line", "Dividers"],
  ["line-strong", "Control borders (3:1)"],
  ["accent", "Actions only"],
  ["accent-text", "Links"],
  ["accent-soft", "Selected fills"],
  ["deep", "Dark bands"],
  ["success", "Paid, done"],
  ["warning", "Waiting"],
  ["danger", "Errors"],
] as const;

const typeScale = [
  ["text-5xl", "Display", "I build websites."],
  ["text-4xl", "H1", "Prices you can plan around"],
  ["text-3xl", "H2", "How a project goes"],
  ["text-2xl", "H3", "Business website"],
  ["text-xl", "H4", "Add-ons"],
  ["text-lg", "Lead", "Fixed price, agreed before I start."],
  ["text-base", "Body", "You see the design before you pay anything."],
  ["text-sm", "Small", "Prices in other currencies are approximate."],
  ["text-xs", "Caption", "Updated daily"],
] as const;

export default async function DesignPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main className="container-page flex flex-col gap-20 py-16">
      <header className="flex flex-col gap-4">
        <p className="eyebrow">Tech-Hub Launch</p>
        <h1 className="text-4xl">Design system</h1>
        <p className="max-w-[60ch] text-lg text-ink-2">
          Tokens and components every page is built from. Restraint over decoration: one action colour, a
          strict 4/8px spacing grid, a fluid type scale, squarer corners. Open <code>/ar/design</code> to
          check right-to-left.
        </p>
      </header>

      <Section
        title="Colour"
        note="Every token is defined once with light-dark(). Toggle the theme to compare."
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {colours.map(([token, use]) => (
            <div key={token} className="flex flex-col gap-2">
              <div
                className="h-16 rounded-md border border-line"
                style={{ background: `var(--${token})` }}
                aria-hidden="true"
              />
              <div className="text-sm">
                <code className="font-semibold">{token}</code>
                <p className="text-ink-3">{use}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Type"
        note="Archivo for headings, Inter for text, IBM Plex Sans Arabic for Arabic. Sizes scale fluidly with clamp()."
      >
        <div className="flex flex-col divide-y divide-line">
          {typeScale.map(([cls, name, sample]) => (
            <div key={cls} className="grid gap-2 py-4 sm:grid-cols-[160px_1fr] sm:items-baseline">
              <code className="text-sm text-ink-3">
                {name} · {cls}
              </code>
              <p
                className={`${cls} ${["text-5xl", "text-4xl", "text-3xl", "text-2xl", "text-xl"].includes(cls) ? "font-display font-light tracking-tight" : ""}`}
              >
                {sample}
              </p>
            </div>
          ))}
          <div className="grid gap-2 py-4 sm:grid-cols-[160px_1fr] sm:items-baseline">
            <code className="text-sm text-ink-3">Arabic</code>
            <p lang="ar" dir="rtl" className="font-arabic text-3xl font-light">
              أصمم مواقع للأعمال الصغيرة
            </p>
          </div>
        </div>
      </Section>

      <Section
        title="Spacing, radius and elevation"
        note="Spacing is a 4px grid. Corners stay small. Shadows are layered and soft."
      >
        <div className="flex flex-wrap items-end gap-4">
          {[1, 2, 3, 4, 6, 8, 12, 16, 24].map((n) => (
            <div key={n} className="flex flex-col items-center gap-2">
              <div className="bg-accent" style={{ inlineSize: n * 4, blockSize: n * 4 }} aria-hidden="true" />
              <code className="text-xs text-ink-3">{n * 4}</code>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-4">
          {["xs", "sm", "md", "lg", "xl", "2xl"].map((r) => (
            <div
              key={r}
              className="grid size-20 place-items-center border border-line-strong bg-band text-xs"
              style={{ borderRadius: `var(--radius-${r})` }}
            >
              {r}
            </div>
          ))}
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {["shadow-1", "shadow-2", "shadow-3"].map((s) => (
            <div key={s} className={`grid h-24 place-items-center rounded-lg bg-surface ${s}`}>
              <code className="text-sm">{s}</code>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Motion"
        note="150 to 300 ms, ease-out, a spring for sheets. Reduced motion turns every animation off."
      >
        <ul className="grid gap-2 text-sm text-ink-2 sm:grid-cols-3">
          <li>
            <code>--duration-fast</code> 150ms: hovers, presses
          </li>
          <li>
            <code>--duration-base</code> 200ms: fades, toggles
          </li>
          <li>
            <code>--duration-slow</code> 300ms: accordions, reveals
          </li>
          <li>
            <code>--ease-out</code> cubic-bezier(.2,.8,.2,1)
          </li>
          <li>
            <code>--ease-spring</code> linear() spring for sheets
          </li>
          <li>Only transform and opacity animate. Never layout.</li>
        </ul>
      </Section>

      <Section title="Components">
        <Playground />
      </Section>

      <Section title="Display">
        <div className="grid gap-8 lg:grid-cols-2">
          <Card className="flex flex-col gap-4 p-6">
            <h3 className="text-lg">Badges and statuses</h3>
            <div className="flex flex-wrap gap-2">
              <Badge>Neutral</Badge>
              <Badge tone="accent">Recommended</Badge>
              <Badge tone="success">Included</Badge>
              <Badge tone="warning">Waiting</Badge>
              <Badge tone="danger">Failed</Badge>
              <Badge tone="inverse">Concept</Badge>
            </div>
            <div className="flex flex-wrap gap-2">
              {ORDER_STATUSES.map((s) => (
                <StatusPill key={s} status={s} label={s.replace(/_/g, " ")} />
              ))}
            </div>
          </Card>
          <Card className="flex flex-col gap-4 p-6">
            <h3 className="text-lg">Price</h3>
            <div className="flex flex-wrap gap-10">
              <Price usd="$400" local="≈ SAR 1,500" size="lg" />
              <Price usd="$150" size="md" />
              <Price usd="$40" local="≈ EGP 2,000" size="sm" />
            </div>
          </Card>
          <Card className="flex flex-col gap-4 p-6">
            <h3 className="text-lg">Stepper</h3>
            <Stepper
              label="Order progress"
              current={1}
              steps={[
                { key: "a", label: "Website" },
                { key: "b", label: "Extras" },
                { key: "c", label: "Details" },
                { key: "d", label: "Review" },
              ]}
            />
          </Card>
          <Card className="flex flex-col gap-3 p-6">
            <h3 className="text-lg">Skeleton</h3>
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="w-full" />
            <Skeleton className="w-5/6" />
          </Card>
          <div className="lg:col-span-2">
            <EmptyState icon={<SearchIcon />} title="No orders match">
              Try a different status or clear the search.
            </EmptyState>
          </div>
        </div>
      </Section>
    </main>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-6 border-t border-line pt-10">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl">{title}</h2>
        {note ? <p className="text-ink-2">{note}</p> : null}
      </div>
      {children}
    </section>
  );
}
