"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  FolderKanban,
  Share2,
  Users,
  Workflow,
} from "lucide-react";

import { AutomationOverview } from "@/components/automation-overview";
import { PlatformTelegramIcon } from "@/components/platform-telegram-icon";
import ThemeToggleButton from "@/components/theme-toggle-button";
import { Button } from "@/components/ui/button";

export default function AutomationsPage() {
  const router = useRouter();

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50 text-slate-900 selection:bg-blue-500/20 dark:bg-[#070b14] dark:text-zinc-100 dark:selection:bg-blue-500/30">
      {/* Iluminação radial azul de fundo (Claro e Escuro) */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-blue-400/20 blur-[120px] dark:bg-blue-700/20" />
        <div className="absolute -bottom-32 -right-24 h-[460px] w-[460px] rounded-full bg-sky-300/25 blur-[130px] dark:bg-sky-600/20" />
        <div className="absolute left-1/2 top-1/3 h-[300px] w-[500px] -translate-x-1/2 rounded-full bg-blue-200/30 blur-[110px] dark:bg-blue-900/15" />
      </div>

      {/* Barra Superior */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl dark:border-white/[0.06] dark:bg-[#080d17]/80">
        <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/")}
              className="gap-1.5 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Início</span>
            </Button>

            <div className="h-4 w-px bg-slate-200 dark:bg-white/10" />

            <div className="flex items-center gap-2.5">
              <PlatformTelegramIcon className="h-5 w-5 text-blue-600 dark:text-sky-400" />
              <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
                Telegram Files
              </span>
              <span className="hidden rounded-full border border-blue-500/25 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-medium text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300 sm:inline-block">
                Regras & Fluxos
              </span>
            </div>
          </div>

          <nav className="flex items-center gap-1 sm:gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="gap-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
              onClick={() => router.push("/accounts")}
            >
              <Users className="h-4 w-4 text-slate-400 dark:text-zinc-400" />
              <span className="hidden sm:inline">Contas</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="gap-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
              onClick={() => router.push("/files")}
            >
              <FolderKanban className="h-4 w-4 text-slate-400 dark:text-zinc-400" />
              <span className="hidden sm:inline">Arquivos</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="gap-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
              onClick={() => router.push("/share")}
            >
              <Share2 className="h-4 w-4 text-slate-400 dark:text-zinc-400" />
              <span className="hidden sm:inline">Compartilhar</span>
            </Button>

            <div className="mx-1 h-4 w-px bg-slate-200 dark:bg-white/10" />

            <ThemeToggleButton />
          </nav>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="relative z-10 container mx-auto max-w-6xl space-y-8 px-4 py-8">
        {/* Hero / Cabeçalho */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-5">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-blue-600 to-blue-700 shadow-[0_10px_25px_rgba(37,99,235,0.35)] dark:to-blue-800 dark:shadow-[0_0_30px_rgba(37,99,235,0.45)]">
              <Workflow className="h-8 w-8 text-white" />
            </div>

            <div className="hidden h-12 w-px bg-slate-200 dark:bg-white/10 sm:block" />

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Automações de Download
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
                Configure regras de pré-carregamento, download automático e
                organização de pastas por canal.
              </p>
            </div>
          </div>
        </div>

        {/* Container das Regras de Automação */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="h-6 w-1 rounded-full bg-gradient-to-b from-sky-400 to-blue-600" />
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
              Canais Monitorados
            </h2>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-[0_8px_30px_rgba(37,99,235,0.06)] backdrop-blur-md dark:border-white/[0.08] dark:bg-[#0e131f]/90 dark:shadow-[0_8px_30px_rgb(0,0,0,0.4)] sm:p-6">
            {/* Linha luminosa azul no topo do container */}
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-500 opacity-90" />
            <AutomationOverview />
          </div>
        </section>
      </main>
    </div>
  );
}