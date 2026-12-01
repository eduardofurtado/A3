"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FolderKanban,
  type LucideIcon,
  Share2,
  Workflow,
} from "lucide-react";

import { PlatformTelegramIcon } from "@/components/platform-telegram-icon";
import ThemeToggleButton from "@/components/theme-toggle-button";
import { Button } from "@/components/ui/button";
import { useShareEnabled } from "@/hooks/use-share-enabled";
import { cn } from "@/lib/utils";

export type AppSection =
  | "home"
  | "accounts"
  | "files"
  | "automations"
  | "share";

const NAV_ITEMS: {
  section: AppSection;
  href: string;
  label: string;
  icon: LucideIcon;
}[] = [
  { section: "files", href: "/files", label: "Arquivos", icon: FolderKanban },
  {
    section: "automations",
    href: "/automations",
    label: "Automações",
    icon: Workflow,
  },
  { section: "share", href: "/share", label: "Compartilhar", icon: Share2 },
];

const navButtonClass =
  "gap-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-300 dark:hover:bg-white/[0.06] dark:hover:text-white";

/** Blue radial glow used as the page background (light and dark). */
export function AppBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-blue-400/20 blur-[120px] dark:bg-blue-700/20" />
      <div className="absolute -bottom-32 -right-24 h-[460px] w-[460px] rounded-full bg-sky-300/25 blur-[130px] dark:bg-sky-600/20" />
      <div className="absolute left-1/2 top-1/3 h-[300px] w-[500px] -translate-x-1/2 rounded-full bg-blue-200/30 blur-[110px] dark:bg-blue-900/15" />
    </div>
  );
}

interface AppShellProps {
  section: AppSection;
  /** Text shown next to the logo. */
  title?: string;
  /** Small pill shown after the title. */
  badge?: string;
  /** Extra controls rendered at the end of the top bar. */
  actions?: React.ReactNode;
  /** Replaces the default `<main>` container. */
  bare?: boolean;
  children: React.ReactNode;
}

export function AppShell({
  section,
  title = "Telegram Files",
  badge,
  actions,
  bare,
  children,
}: AppShellProps) {
  const isHome = section === "home";
  const shareEnabled = useShareEnabled();
  // The share module can be switched off on the server (SHARE_ENABLED=false).
  const navItems = NAV_ITEMS.filter(
    (item) =>
      item.section !== section && (item.section !== "share" || shareEnabled),
  );

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50 text-slate-900 selection:bg-blue-500/20 dark:bg-[#070b14] dark:text-zinc-100 dark:selection:bg-blue-500/30">
      <AppBackground />

      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl dark:border-white/[0.06] dark:bg-[#080d17]/80">
        <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4">
          <div className="flex min-w-0 items-center gap-3">
            {!isHome && (
              <>
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className={cn("gap-1.5 rounded-xl", navButtonClass)}
                >
                  <Link href="/">
                    <ArrowLeft className="h-4 w-4" />
                    <span className="hidden sm:inline">Início</span>
                  </Link>
                </Button>
                <div className="h-4 w-px bg-slate-200 dark:bg-white/10" />
              </>
            )}

            <div className="flex min-w-0 items-center gap-2.5">
              <PlatformTelegramIcon
                className={cn(
                  "shrink-0 text-blue-600 dark:text-sky-400",
                  isHome ? "h-6 w-6" : "h-5 w-5",
                )}
              />
              <span
                className={cn(
                  "truncate font-semibold tracking-tight text-slate-900 dark:text-white",
                  isHome ? "text-base" : "text-sm",
                )}
              >
                {title}
              </span>
              {badge && (
                <span className="hidden shrink-0 rounded-full border border-blue-500/25 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-medium text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300 md:inline-block">
                  {badge}
                </span>
              )}
            </div>
          </div>

          <nav className="flex shrink-0 items-center gap-1 sm:gap-2">
            {navItems.map(({ href, label, icon: Icon }) => (
              <Button
                key={href}
                asChild
                variant="ghost"
                size="sm"
                className={navButtonClass}
              >
                <Link href={href} aria-label={label}>
                  <Icon className="h-4 w-4 text-slate-400 dark:text-zinc-400" />
                  <span className="hidden sm:inline">{label}</span>
                </Link>
              </Button>
            ))}

            <div className="mx-1 h-4 w-px bg-slate-200 dark:bg-white/10" />

            <ThemeToggleButton />
            {actions}
          </nav>
        </div>
      </header>

      {bare ? (
        children
      ) : (
        <main className="container relative z-10 mx-auto max-w-6xl space-y-8 px-4 py-8">
          {children}
        </main>
      )}
    </div>
  );
}

interface PageHeroProps {
  icon: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
}

/** Large page heading with the gradient icon tile. */
export function PageHero({
  icon,
  title,
  description,
  children,
}: PageHeroProps) {
  return (
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
      <div className="flex items-center gap-5">
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-blue-600 to-blue-700 text-white shadow-[0_10px_25px_rgba(37,99,235,0.35)] dark:to-blue-800 dark:shadow-[0_0_30px_rgba(37,99,235,0.45)] [&_svg]:h-8 [&_svg]:w-8">
          {icon}
        </div>

        <div className="hidden h-12 w-px bg-slate-200 dark:bg-white/10 sm:block" />

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {title}
          </h1>
          {description && (
            <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
              {description}
            </p>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}

/** Section title with the vertical gradient accent. */
export function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-6 w-1 rounded-full bg-gradient-to-b from-sky-400 to-blue-600" />
      <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
        {children}
      </h2>
    </div>
  );
}

/** Translucent card used to wrap page content. */
export function GlassPanel({
  className,
  accent = "top",
  children,
}: {
  className?: string;
  accent?: "top" | "bottom" | "none";
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-[0_8px_30px_rgba(37,99,235,0.06)] backdrop-blur-md dark:border-white/[0.08] dark:bg-[#0e131f]/90 dark:shadow-[0_8px_30px_rgb(0,0,0,0.4)] sm:p-6",
        className,
      )}
    >
      {accent !== "none" && (
        <div
          className={cn(
            "absolute inset-x-0 h-[2px] bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-500 opacity-90",
            accent === "top" ? "top-0" : "bottom-0",
          )}
        />
      )}
      {children}
    </div>
  );
}

export const primaryGradientButtonClass =
  "h-10 gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 font-medium text-white shadow-[0_8px_20px_rgba(37,99,235,0.3)] transition-all hover:from-blue-500 hover:to-sky-400 hover:shadow-[0_10px_25px_rgba(56,189,248,0.45)] dark:shadow-[0_0_20px_rgba(37,99,235,0.45)]";
