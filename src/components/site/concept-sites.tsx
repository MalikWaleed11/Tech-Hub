import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/*
  Concept client websites, drawn in CSS so they are sharp on every screen and cost no image downloads.
  Sizes use container query units (cqw), so each mock scales as one picture, like a screenshot.
  They are decorative (aria-hidden); the surrounding figure carries the description and a "Concept" label.
*/

export function BrowserFrame({
  url,
  children,
  className,
  tag,
}: {
  url: string;
  children: ReactNode;
  className?: string;
  /** A small label in the toolbar, e.g. "Concept". */
  tag?: ReactNode;
}) {
  return (
    <div
      dir="ltr"
      lang="en"
      className={cn(
        "overflow-hidden rounded-xl bg-white shadow-3 ring-1 ring-black/10 [container-type:inline-size]",
        className,
      )}
    >
      <div className="flex h-[max(26px,3.2cqw)] items-center gap-[0.9cqw] border-b border-black/[0.06] bg-[#f3f2ef] px-[1.8cqw]">
        <i className="size-[max(7px,0.95cqw)] rounded-full bg-[#ff5f57]" />
        <i className="size-[max(7px,0.95cqw)] rounded-full bg-[#febc2e]" />
        <i className="size-[max(7px,0.95cqw)] rounded-full bg-[#28c840]" />
        {/* The label sits by the dots, where the phone in the hero scene never covers it. */}
        {tag ? <span className="ms-[2cqw] shrink-0">{tag}</span> : null}
        <span
          className={cn(
            tag ? "ms-[1.2cqw]" : "ms-[2cqw]",
            "flex h-[62%] max-w-[46%] flex-1 items-center gap-[0.6cqw] truncate rounded-[0.8cqw] bg-white px-[1.4cqw] text-[max(9px,1.15cqw)] font-medium text-[#55606a] ring-1 ring-black/[0.05]",
          )}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-[1.1em] shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
          >
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V8a4 4 0 018 0v3" />
          </svg>
          {url}
        </span>
      </div>
      {children}
    </div>
  );
}

export function PhoneFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    // The outer box is the size reference: the bezel and corners scale with the phone, not with the screen.
    <div dir="ltr" lang="en" className={cn("[container-type:inline-size]", className)}>
      <div className="rounded-[14cqw] bg-[#0d0f11] p-[3.2cqw] shadow-3 ring-1 ring-white/10">
        <div className="relative overflow-hidden rounded-[11cqw] bg-white [container-type:inline-size]">
          <div className="absolute start-1/2 top-[2.4cqw] z-10 h-[5.5cqw] w-[28cqw] -translate-x-1/2 rounded-full bg-[#0d0f11]" />
          {children}
        </div>
      </div>
    </div>
  );
}

/* ---------- Ember & Salt: a charcoal grill restaurant ---------- */

const ember = {
  bg: "#fbf4ec",
  ink: "#2a1a10",
  muted: "#6b5243",
  rust: "#b4511d",
  flame: "#ff8a3d",
};

function Dish({ className }: { className?: string }) {
  return (
    <div className={cn("relative aspect-square", className)}>
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_40%_35%,#ffffff,#efe6dc_70%)] shadow-[1.2cqw_1.6cqw_0_rgba(0,0,0,0.14)]" />
      <div className="absolute inset-[19%] rounded-full bg-[radial-gradient(circle_at_35%_32%,#ffd9a6,#dd7b2f_58%,#9a3d12)]" />
      <div className="absolute inset-[34%_30%_38%_34%] rotate-[-18deg] rounded-full bg-[#6d2a0c] opacity-60" />
      <i className="absolute left-[38%] top-[30%] h-[7%] w-[15%] rotate-[-25deg] rounded-full bg-[#4f8a3a]" />
      <i className="absolute left-[55%] top-[52%] h-[7%] w-[15%] rotate-[30deg] rounded-full bg-[#5f9d47]" />
      <i className="absolute left-[30%] top-[56%] h-[6%] w-[12%] rotate-[8deg] rounded-full bg-[#4f8a3a]" />
    </div>
  );
}

export function EmberDesktop({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={cn("flex flex-col", compact ? "aspect-[4/3]" : "aspect-[16/9.4]")}
      style={{ background: ember.bg, color: ember.ink }}
    >
      <div className="flex items-center justify-between px-[4cqw] py-[2.2cqw]">
        <span className="font-display text-[2cqw] font-extrabold tracking-[-0.03em]">Ember &amp; Salt</span>
        <span
          className="flex items-center gap-[2.6cqw] text-[1.2cqw] font-medium"
          style={{ color: ember.muted }}
        >
          <span>Menu</span>
          <span>Visit</span>
          <span>Private dining</span>
          <span
            className="rounded-full px-[1.6cqw] py-[0.7cqw] font-semibold"
            style={{ background: ember.ink, color: ember.bg }}
          >
            Book a table
          </span>
        </span>
      </div>
      <div className="grid flex-1 grid-cols-[1.05fr_1fr]">
        <div className="flex flex-col justify-center gap-[1.8cqw] px-[4cqw] pb-[3cqw]">
          <span
            className="text-[1.15cqw] font-semibold uppercase tracking-[0.08em]"
            style={{ color: ember.rust }}
          >
            Open tonight until 11 pm
          </span>
          <span className="font-display text-[4.6cqw] font-extrabold leading-[0.98] tracking-[-0.035em]">
            Charcoal-grilled.
            <br />
            Made fresh daily.
          </span>
          <span className="max-w-[30ch] text-[1.35cqw] leading-[1.5]" style={{ color: ember.muted }}>
            Book a table in 30 seconds, or order on WhatsApp for pickup.
          </span>
          <span className="flex gap-[1.2cqw] text-[1.25cqw] font-semibold">
            <span className="rounded-full px-[2cqw] py-[1cqw]" style={{ background: ember.flame }}>
              Book a table
            </span>
            <span
              className="rounded-full px-[2cqw] py-[1cqw] ring-1"
              style={{ boxShadow: `inset 0 0 0 1.5px ${ember.ink}` }}
            >
              See the menu
            </span>
          </span>
        </div>
        <div className="relative overflow-hidden bg-[linear-gradient(155deg,#ffa25f,#e05a28)]">
          <Dish className="absolute left-[14%] top-[10%] w-[72%]" />
          <div className="absolute bottom-[6%] left-[6%] right-[6%] flex gap-[1cqw]">
            {[
              ["Lamb chops", "68"],
              ["Grilled halloumi", "34"],
              ["Smoked eggplant", "28"],
            ].map(([name, price]) => (
              <span
                key={name}
                className="flex flex-1 flex-col rounded-[0.9cqw] bg-white/90 px-[1.2cqw] py-[0.9cqw] text-[1cqw] backdrop-blur"
              >
                <b className="font-semibold">{name}</b>
                <span style={{ color: ember.muted }}>SAR {price}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function EmberMobile() {
  return (
    <div className="flex aspect-[9/19] flex-col" style={{ background: ember.bg, color: ember.ink }}>
      <div className="relative h-[44%] overflow-hidden bg-[linear-gradient(155deg,#ffa25f,#e05a28)]">
        <Dish className="absolute left-[16%] top-[20%] w-[68%]" />
      </div>
      <div className="flex flex-1 flex-col gap-[3.5cqw] px-[7cqw] pt-[6cqw]">
        <span
          className="text-[3.6cqw] font-semibold uppercase tracking-[0.06em]"
          style={{ color: ember.rust }}
        >
          Open until 11 pm
        </span>
        <span className="font-display text-[10cqw] font-extrabold leading-[0.98] tracking-[-0.035em]">
          Ember &amp; Salt
        </span>
        <span className="text-[4.2cqw] leading-[1.45]" style={{ color: ember.muted }}>
          Charcoal-grilled food, made fresh every day.
        </span>
        <span
          className="mt-[2cqw] rounded-full py-[3.6cqw] text-center text-[4.4cqw] font-semibold"
          style={{ background: ember.flame }}
        >
          Book a table
        </span>
        <span
          className="rounded-full py-[3.6cqw] text-center text-[4.4cqw] font-semibold"
          style={{ background: ember.ink, color: ember.bg }}
        >
          Order on WhatsApp
        </span>
      </div>
    </div>
  );
}

/* ---------- Bright Smile Dental ---------- */

export function SmileDesktop() {
  return (
    <div className="flex aspect-[4/3] flex-col bg-[#f3fbfd] text-[#0e2a33]">
      <div className="flex items-center justify-between px-[5cqw] py-[3.4cqw] text-[2.2cqw]">
        <span className="font-display text-[3cqw] font-bold tracking-[-0.02em]">Bright Smile</span>
        <span className="rounded-full bg-[#0e7490] px-[2.6cqw] py-[1.2cqw] font-semibold text-white">
          Book
        </span>
      </div>
      <div className="grid flex-1 grid-cols-[1.15fr_1fr] gap-[3cqw] px-[5cqw] pb-[5cqw]">
        <div className="flex flex-col justify-center gap-[2.6cqw]">
          <span className="font-display text-[6cqw] font-bold leading-[1] tracking-[-0.03em]">
            Gentle dental care for the whole family
          </span>
          <span className="flex flex-col gap-[1.4cqw]">
            <i className="h-[1.4cqw] w-[90%] rounded-full bg-[#0e2a33]/10" />
            <i className="h-[1.4cqw] w-[70%] rounded-full bg-[#0e2a33]/10" />
          </span>
          <span className="self-start rounded-full bg-[#7fd3ee] px-[3cqw] py-[1.6cqw] text-[2.3cqw] font-semibold">
            Book an appointment
          </span>
        </div>
        <div className="relative overflow-hidden rounded-[2.4cqw] bg-[linear-gradient(160deg,#a8e6f6,#3aa6c9)]">
          <div className="absolute left-[24%] top-[18%] h-[56%] w-[52%] rounded-[42%_42%_30%_30%] bg-white shadow-[2cqw_2.4cqw_0_rgba(0,0,0,0.12)]" />
          <div className="absolute left-[33%] top-[66%] h-[18%] w-[12%] rounded-b-full bg-white" />
          <div className="absolute right-[33%] top-[66%] h-[18%] w-[12%] rounded-b-full bg-white" />
          <i className="absolute right-[16%] top-[14%] size-[8%] rotate-45 rounded-[20%] bg-white/80" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-[2cqw] border-t border-[#0e2a33]/10 px-[5cqw] py-[3cqw] text-[1.9cqw]">
        {[
          ["Cleaning", "250"],
          ["Whitening", "900"],
          ["Check-up", "150"],
        ].map(([n, p]) => (
          <span key={n} className="flex flex-col">
            <b className="font-semibold">{n}</b>
            <span className="text-[#0e2a33]/60">From SAR {p}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- Iron Yard Gym ---------- */

export function IronDesktop() {
  return (
    <div className="flex aspect-[4/3] flex-col bg-[#111410] text-[#eef6dc]">
      <div className="flex items-center justify-between px-[5cqw] py-[3.4cqw] text-[2.2cqw]">
        <span className="font-display text-[3cqw] font-extrabold uppercase tracking-[0.02em]">Iron Yard</span>
        <span className="flex gap-[3cqw] text-[#eef6dc]/60">
          <span>Classes</span>
          <span>Prices</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col justify-center gap-[2.6cqw] px-[5cqw]">
        <span className="font-display text-[8cqw] font-extrabold uppercase leading-[0.9] tracking-[-0.02em]">
          Train hard.
          <br />
          <span className="text-[#c6e377]">First week free.</span>
        </span>
        <span className="self-start rounded-[1cqw] bg-[#c6e377] px-[3cqw] py-[1.6cqw] text-[2.3cqw] font-bold text-[#111410]">
          Start free trial
        </span>
      </div>
      <div className="grid grid-cols-4 gap-[1.4cqw] px-[5cqw] pb-[5cqw] pt-[3cqw] text-[1.7cqw]">
        {[
          ["Mon", "HIIT", "6:30"],
          ["Tue", "Strength", "7:00"],
          ["Wed", "Boxing", "6:30"],
          ["Thu", "Mobility", "8:00"],
        ].map(([d, c, h]) => (
          <span key={d} className="flex flex-col gap-[0.6cqw] rounded-[1.2cqw] bg-white/[0.06] p-[1.6cqw]">
            <span className="text-[#eef6dc]/50">{d}</span>
            <b className="font-semibold">{c}</b>
            <span className="text-[#c6e377]">{h} pm</span>
          </span>
        ))}
      </div>
    </div>
  );
}
