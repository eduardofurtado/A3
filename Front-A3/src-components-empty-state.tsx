"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import prettyBytes from "pretty-bytes";
import {
  AlertTriangle,
  ArrowDownAZ,
  ArrowUpDown,
  Check,
  ChevronDown,
  Database,
  Download,
  FolderKanban,
  ListFilter,
  Loader2,
  LogOut,
  MessageSquare,
  Plus,
  Search,
  Share2,
  Sparkles,
  Workflow,
} from "lucide-react";

import { AccountList } from "./account-list";
import { type TelegramAccount } from "@/lib/types";
import { PlatformTelegramIcon } from "@/components/platform-telegram-icon";
import { AccountDialog } from "@/components/account-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAdminSession } from "@/hooks/use-admin-session";
import { DotmTriangle2 } from "@/components/ui/dotm-triangle-2";
import ThemeToggleButton from "@/components/theme-toggle-button";

interface EmptyStateProps {
  isLoadingAccount?: boolean;
  hasAccounts: boolean;
  accounts?: TelegramAccount[];
  message?: string;
  onSelectAccount?: (accountId: string) => void;
}

interface FileCount {
  downloading: number;
  completed: number;
  downloadedSize: number;
}

type SortOption = "default" | "name" | "status";

const SORT_LABELS: Record<SortOption, string> = {
  default: "Ordenar",
  name: "Nome (A–Z)",
  status: "Status (Ativas)",
};

export function EmptyState({
  isLoadingAccount,
  hasAccounts,
  accounts = [],
  message,
  onSelectAccount,
}: EmptyStateProps) {
  const router = useRouter();
  const { logout } = useAdminSession();
  const [loggingOut, setLoggingOut] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOption>("default");

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  const filteredAccounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? accounts.filter(
          (acc) =>
            acc.name.toLowerCase().includes(q) ||
            (acc.phoneNumber && acc.phoneNumber.toLowerCase().includes(q)),
        )
      : [...accounts];

    if (sortOrder === "name") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortOrder === "status") {
      list.sort((a, b) =>
        a.status === b.status ? 0 : a.status === "active" ? -1 : 1,
      );
    }
    return list;
  }, [accounts, searchQuery, sortOrder]);

  if (message) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#0e131f]/70 px-6 py-16 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-400">
          <MessageSquare className="h-7 w-7" />
        </div>
        <h2 className="mb-2 text-xl font-semibold text-white">{message}</h2>
        <p className="max-w-md text-sm text-zinc-400">
          Selecione um chat ou canal no menu superior para visualizar e gerenciar
          seus arquivos.
        </p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#070b14] text-zinc-100 selection:bg-blue-500/30">
      {/* Iluminação radial azul de fundo */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-blue-700/20 blur-[120px]" />
        <div className="absolute -bottom-32 -right-24 h-[460px] w-[460px] rounded-full bg-sky-600/20 blur-[130px]" />
        <div className="absolute left-1/2 top-1/3 h-[300px] w-[500px] -translate-x-1/2 rounded-full bg-blue-900/15 blur-[110px]" />
      </div>

      {/* Barra Superior */}
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#080d17]/80 backdrop-blur-xl">
        <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <PlatformTelegramIcon className="h-6 w-6 text-sky-400" />
            <span className="text-base font-semibold tracking-tight text-white">
              Telegram Files
            </span>
            <span className="hidden rounded-full border border-blue-500/30 bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-medium text-blue-300 sm:inline-block">
              Control Center
            </span>
          </div>

          <nav className="flex items-center gap-1 sm:gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="gap-2 text-zinc-300 hover:bg-white/[0.06] hover:text-white"
              onClick={() => router.push("/files")}
            >
              <FolderKanban className="h-4 w-4 text-zinc-400" />
              <span className="hidden sm:inline">Arquivos</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="gap-2 text-zinc-300 hover:bg-white/[0.06] hover:text-white"
              onClick={() => router.push("/automations")}
            >
              <Workflow className="h-4 w-4 text-zinc-400" />
              <span className="hidden sm:inline">Automações</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="gap-2 text-zinc-300 hover:bg-white/[0.06] hover:text-white"
              onClick={() => router.push("/share")}
            >
              <Share2 className="h-4 w-4 text-zinc-400" />
              <span className="hidden sm:inline">Compartilhar</span>
            </Button>

            <div className="mx-1 h-4 w-px bg-white/10" />

            <ThemeToggleButton />

            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Sair"
              className="text-zinc-400 hover:bg-white/[0.06] hover:text-rose-400"
              disabled={loggingOut}
              onClick={() => void handleLogout()}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </nav>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="relative z-10 container mx-auto max-w-6xl space-y-9 px-4 py-9">
        {/* Hero / Cabeçalho */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-5">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-blue-600 to-blue-800 shadow-[0_0_30px_rgba(37,99,235,0.45)]">
              <PlatformTelegramIcon className="h-8 w-8 text-white" />
            </div>

            <div className="hidden h-12 w-px bg-white/10 sm:block" />

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Visão Geral
              </h1>
              <p className="mt-1 text-sm text-zinc-400">
                Gerencie suas contas conectadas, acompanhe downloads e configure
                automações.
              </p>
            </div>
          </div>

          <AccountDialog isAdd={true}>
            <Button className="h-10 gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 font-medium text-white shadow-[0_0_20px_rgba(37,99,235,0.45)] transition-all hover:from-blue-500 hover:to-sky-400 hover:shadow-[0_0_25px_rgba(56,189,248,0.65)]">
              <Plus className="h-4 w-4" />
              Nova Conta
            </Button>
          </AccountDialog>
        </div>

        {/* Cards de Métricas com Sparklines */}
        <StatsOverview />

        {/* Seção de Contas */}
        <section className="space-y-5 pt-2">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="h-6 w-1 rounded-full bg-gradient-to-b from-sky-400 to-blue-600" />
              <h2 className="text-lg font-semibold tracking-tight text-white">
                Contas do Telegram ({filteredAccounts.length})
              </h2>
            </div>

            {/* Busca e Dropdown de Ordenação */}
            <div className="flex items-center gap-2.5">
              <div className="relative flex-1 sm:w-56">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar conta..."
                  className="h-9 w-full rounded-xl border border-white/10 bg-[#0e131f]/90 pl-9 pr-3 text-xs text-zinc-200 placeholder:text-zinc-500 focus:border-blue-500/50 focus:outline-none"
                />
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3.5 text-xs font-medium transition-colors focus:outline-none ${
                      sortOrder !== "default"
                        ? "border-blue-500/50 bg-blue-500/15 text-blue-200"
                        : "border-white/10 bg-[#0e131f]/90 text-zinc-300 hover:border-blue-500/40 hover:text-white"
                    }`}
                  >
                    <ArrowUpDown className="h-3.5 w-3.5 text-sky-400" />
                    <span>{SORT_LABELS[sortOrder]}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
                  </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align="end"
                  className="w-48 rounded-xl border border-white/10 bg-[#0e131f]/95 p-1.5 text-zinc-200 shadow-2xl backdrop-blur-xl"
                >
                  <DropdownMenuLabel className="px-2 py-1 text-[11px] font-medium text-zinc-400">
                    Ordenar contas por
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-white/10" />

                  <DropdownMenuItem
                    onClick={() => setSortOrder("default")}
                    className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs focus:bg-blue-500/15 focus:text-white"
                  >
                    <span className="flex items-center gap-2">
                      <ListFilter className="h-3.5 w-3.5 text-zinc-400" />
                      Ordem padrão
                    </span>
                    {sortOrder === "default" && (
                      <Check className="h-3.5 w-3.5 text-sky-400" />
                    )}
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() => setSortOrder("name")}
                    className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs focus:bg-blue-500/15 focus:text-white"
                  >
                    <span className="flex items-center gap-2">
                      <ArrowDownAZ className="h-3.5 w-3.5 text-zinc-400" />
                      Nome (A–Z)
                    </span>
                    {sortOrder === "name" && (
                      <Check className="h-3.5 w-3.5 text-sky-400" />
                    )}
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() => setSortOrder("status")}
                    className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs focus:bg-blue-500/15 focus:text-white"
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-zinc-400" />
                      Status (Ativas primeiro)
                    </span>
                    {sortOrder === "status" && (
                      <Check className="h-3.5 w-3.5 text-sky-400" />
                    )}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {isLoadingAccount ? (
            <div className="flex h-48 items-center justify-center rounded-2xl border border-white/10 bg-[#0e131f]/60">
              <DotmTriangle2
                size={32}
                dotSize={4}
                speed={1.4}
                opacityBase={0.1}
                opacityMid={0.4}
                opacityPeak={0.95}
                ariaLabel="Carregando contas"
              />
            </div>
          ) : hasAccounts && filteredAccounts.length > 0 && onSelectAccount ? (
            <AccountList
              accounts={filteredAccounts}
              onSelectAccount={onSelectAccount}
            />
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#0e131f]/50 py-14 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10">
                <PlatformTelegramIcon className="h-6 w-6 text-blue-400" />
              </div>
              <h3 className="text-base font-semibold text-white">
                {searchQuery
                  ? "Nenhuma conta encontrada para essa busca"
                  : "Nenhuma conta conectada"}
              </h3>
              <p className="mt-1 max-w-sm text-sm text-zinc-400">
                {searchQuery
                  ? "Tente buscar por outro nome ou limpe o filtro."
                  : "Adicione sua primeira conta do Telegram para começar a baixar e organizar arquivos automaticamente."}
              </p>
              {!searchQuery && (
                <div className="mt-5">
                  <AccountDialog isAdd={true}>
                    <Button
                      variant="outline"
                      className="gap-2 border-blue-500/30 bg-blue-500/10 text-blue-200 hover:bg-blue-500/20 hover:text-white"
                    >
                      <Plus className="h-4 w-4" />
                      Conectar Conta
                    </Button>
                  </AccountDialog>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function StatsOverview() {
  const router = useRouter();
  const { data, error, isLoading } = useSWR<FileCount, Error>(`/files/count`);

  if (error) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        Não foi possível carregar as estatísticas de arquivos.
      </div>
    );
  }

  if (isLoading || !data) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex h-24 items-center justify-center rounded-2xl border border-white/[0.08] bg-[#0e131f]/80 text-zinc-500"
          >
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {/* Card 1: Concluídos */}
      <div
        onClick={() => router.push("/files")}
        className="group relative cursor-pointer overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0e131f]/90 p-5 transition-all hover:border-blue-500/40"
      >
        <div className="relative z-10 flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
            <Check className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              CONCLUÍDOS
            </p>
            <p className="mt-0.5 text-2xl font-bold text-white">
              {data.completed}
            </p>
          </div>
        </div>

        <svg
          viewBox="0 0 140 50"
          className="pointer-events-none absolute bottom-0 right-0 h-14 w-36 opacity-75 transition-opacity group-hover:opacity-100"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="waveBlue1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path
            d="M0,45 C25,42 35,28 55,30 C75,32 85,12 105,15 C120,17 130,8 140,10 L140,50 L0,50 Z"
            fill="url(#waveBlue1)"
          />
          <path
            d="M0,45 C25,42 35,28 55,30 C75,32 85,12 105,15 C120,17 130,8 140,10"
            fill="none"
            stroke="#3b82f6"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* Card 2: Baixando Agora */}
      <div
        onClick={() => router.push("/files")}
        className="group relative cursor-pointer overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0e131f]/90 p-5 transition-all hover:border-sky-500/40"
      >
        <div className="relative z-10 flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-500/20 bg-sky-500/10 text-sky-400">
            <Download className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              BAIXANDO AGORA
            </p>
            <p className="mt-0.5 text-2xl font-bold text-white">
              {data.downloading}
            </p>
          </div>
        </div>

        <svg
          viewBox="0 0 140 50"
          className="pointer-events-none absolute bottom-0 right-0 h-14 w-36 opacity-75 transition-opacity group-hover:opacity-100"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="waveSky2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path
            d="M0,44 C20,40 35,34 52,32 C72,30 85,20 105,18 C122,16 130,12 140,10 L140,50 L0,50 Z"
            fill="url(#waveSky2)"
          />
          <path
            d="M0,44 C20,40 35,34 52,32 C72,30 85,20 105,18 C122,16 130,12 140,10"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* Card 3: Espaço Ocupado */}
      <div
        onClick={() => router.push("/files")}
        className="group relative cursor-pointer overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0e131f]/90 p-5 transition-all hover:border-cyan-500/40"
      >
        <div className="relative z-10 flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/15 text-cyan-400">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              ESPAÇO OCUPADO
            </p>
            <p className="mt-0.5 text-2xl font-bold text-white">
              {prettyBytes(data.downloadedSize)}
            </p>
          </div>
        </div>

        <svg
          viewBox="0 0 140 50"
          className="pointer-events-none absolute bottom-0 right-0 h-14 w-36 opacity-80 transition-opacity group-hover:opacity-100"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="waveCyan3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path
            d="M0,46 C22,42 38,24 58,28 C78,32 90,14 110,12 C125,11 132,16 140,14 L140,50 L0,50 Z"
            fill="url(#waveCyan3)"
          />
          <path
            d="M0,46 C22,42 38,24 58,28 C78,32 90,14 110,12 C125,11 132,16 140,14"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    </div>
  );
}