"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme";
import {
  AlertIcon,
  CardIcon,
  LogOutIcon,
  MessageIcon,
  SearchIcon,
  SparkIcon,
  UserIcon,
} from "@/components/ui/icons";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/cn";
import { CommandPalette } from "./command-palette";

const NAV = [
  { href: "/admin", label: "Dashboard", key: "d", icon: SparkIcon },
  { href: "/admin/orders", label: "Orders", key: "o", icon: CardIcon },
  { href: "/admin/leads", label: "Leads", key: "l", icon: UserIcon },
  { href: "/admin/reviews", label: "Reviews", key: "r", icon: MessageIcon },
  { href: "/admin/alerts", label: "Alerts", key: "a", icon: AlertIcon },
  { href: "/admin/data", label: "Data", key: "x", icon: CardIcon },
] as const;

export function AdminShell({
  children,
  badges,
  userName,
}: {
  children: ReactNode;
  badges: Partial<Record<string, number>>;
  userName: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [palette, setPalette] = useState(false);
  const pendingG = useRef(0);

  // Keyboard: ⌘K or / opens search; "g" then a letter jumps to a section.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).matches("input, textarea, select, [contenteditable]");
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette(true);
        return;
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "/") {
        e.preventDefault();
        setPalette(true);
      } else if (e.key === "g") {
        pendingG.current = Date.now();
      } else if (Date.now() - pendingG.current < 1200) {
        const target = NAV.find((n) => n.key === e.key);
        if (target) router.push(target.href);
        pendingG.current = 0;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[232px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-e border-line bg-surface px-3 py-4 lg:flex">
        <Link
          href="/admin"
          className="mb-6 flex items-center gap-2.5 px-3 py-1 text-[1.0625rem] font-semibold tracking-tight"
        >
          <LogoMark /> Admin
        </Link>
        <button
          type="button"
          onClick={() => setPalette(true)}
          className="mb-4 flex min-h-11 items-center gap-2 rounded-md border border-line bg-bg px-3 text-sm text-ink-3 hover:border-line-strong"
        >
          <SearchIcon size={16} />
          <span className="flex-1 text-start">Search orders</span>
          <kbd className="rounded-xs border border-line px-1.5 text-xs">⌘K</kbd>
        </button>
        <nav aria-label="Admin" className="flex flex-col gap-0.5">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active(n.href) ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-md px-3 text-[0.9375rem] font-medium text-ink-2 transition-colors hover:bg-ink/[0.05] hover:text-ink",
                active(n.href) && "bg-ink/[0.06] text-ink",
              )}
            >
              <n.icon size={18} />
              <span className="flex-1">{n.label}</span>
              {badges[n.href] ? (
                <span
                  className={cn(
                    "num rounded-full px-2 text-xs font-semibold",
                    n.href === "/admin/alerts" ? "bg-danger text-white" : "bg-accent text-accent-ink",
                  )}
                >
                  {badges[n.href]}
                </span>
              ) : null}
            </Link>
          ))}
        </nav>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line px-1 pt-3 text-sm">
          <span className="truncate text-ink-2">{userName}</span>
          <div className="flex items-center">
            <ThemeToggle
              className="text-ink hover:bg-ink/[0.06]"
              labels={{ toDark: "Dark theme", toLight: "Light theme" }}
            />
            <SignOut />
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur lg:hidden">
          <Link href="/admin" className="flex items-center gap-2 font-semibold tracking-tight">
            <LogoMark /> Admin
          </Link>
          <div className="flex items-center">
            <button
              type="button"
              aria-label="Search orders"
              onClick={() => setPalette(true)}
              className="grid size-11 place-items-center rounded-md"
            >
              <SearchIcon size={20} />
            </button>
            <ThemeToggle className="text-ink" labels={{ toDark: "Dark theme", toLight: "Light theme" }} />
            <SignOut />
          </div>
        </header>
        <main id="main" className="flex-1 px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-10">
          {children}
        </main>
        <nav
          aria-label="Admin"
          className="safe-bottom fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-surface/95 pt-1 backdrop-blur lg:hidden"
        >
          {NAV.slice(0, 5).map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active(n.href) ? "page" : undefined}
              className={cn(
                "relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.6875rem] font-medium text-ink-3",
                active(n.href) && "text-accent-text",
              )}
            >
              <n.icon size={20} />
              {n.label}
              {badges[n.href] ? (
                <span className="num absolute end-[22%] top-1 rounded-full bg-danger px-1.5 text-[10px] font-semibold text-white">
                  {badges[n.href]}
                </span>
              ) : null}
            </Link>
          ))}
        </nav>
      </div>
      <CommandPalette
        open={palette}
        onOpenChange={setPalette}
        nav={NAV.map(({ href, label, key }) => ({ href, label, key }))}
      />
    </div>
  );
}

function SignOut() {
  const router = useRouter();
  return (
    <button
      type="button"
      aria-label="Sign out"
      className="grid size-11 place-items-center rounded-md text-ink-2 hover:bg-ink/[0.06] hover:text-ink"
      onClick={async () => {
        await authClient.signOut();
        router.push("/admin/sign-in");
      }}
    >
      <LogOutIcon size={18} />
    </button>
  );
}
