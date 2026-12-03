import { getTranslations } from "next-intl/server";

/** Two bordered rows of words drifting in opposite directions. Screen readers get one plain list instead. */
export async function Marquee() {
  const t = await getTranslations("marquee");
  const rowA = t.raw("rowA") as string[];
  const rowB = t.raw("rowB") as string[];
  const row = (items: string[], dim: boolean) =>
    [0, 1, 2].map((rep) => (
      <div key={rep} className="flex shrink-0">
        {items.map((item) => (
          <div key={item} className="flex shrink-0 items-center gap-5 border-e border-line px-9 py-5">
            <span className={`size-1.5 shrink-0 rounded-full ${dim ? "bg-ink/10" : "bg-ink/25"}`} />
            <span className="whitespace-nowrap text-sm tracking-wide text-ink-3">{item}</span>
          </div>
        ))}
      </div>
    ));
  return (
    <section aria-label={t("label")} className="select-none overflow-hidden border-y border-line">
      <ul className="sr-only">
        {[...rowA, ...rowB].map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div aria-hidden="true">
        <div className="marquee-left flex w-max border-b border-line">{row(rowA, false)}</div>
        <div className="marquee-right flex w-max">{row(rowB, true)}</div>
      </div>
    </section>
  );
}
