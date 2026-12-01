"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import prettyBytes from "pretty-bytes";
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  Film,
  FolderKanban,
  Image as ImageIcon,
  Link2,
  Loader2,
  Share2,
  Users,
  Workflow,
} from "lucide-react";

import { PlatformTelegramIcon } from "@/components/platform-telegram-icon";
import ThemeToggleButton from "@/components/theme-toggle-button";
import { Button } from "@/components/ui/button";

interface SharedResourceItem {
  id: string;
  token: string;
  title: string;
  fileName: string;
  fileType: string;
  size: number;
  categoryId?: string;
  enabled: boolean;
  views?: number;
  createdAt?: number;
  expiresAt?: number;
}

export default function SharePage() {
  const router = useRouter();
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const { data, isLoading } = useSWR<SharedResourceItem[]>(`/share`);
  const items = Array.isArray(data) ? data : [];

  const handleCopyLink = (token: string) => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const shareUrl = `${origin}/s/${token}`;
    void navigator.clipboard.writeText(shareUrl);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
  };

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
                Links & Publicações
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
              onClick={() => router.push("/automations")}
            >
              <Workflow className="h-4 w-4 text-slate-400 dark:text-zinc-400" />
              <span className="hidden sm:inline">Automações</span>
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
              <Share2 className="h-8 w-8 text-white" />
            </div>

            <div className="hidden h-12 w-px bg-slate-200 dark:bg-white/10 sm:block" />

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Compartilhamento & Links
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
                Gerencie recursos compartilhados, links públicos, permissões e
                políticas de publicação.
              </p>
            </div>
          </div>

          <Button
            onClick={() => router.push("/files")}
            className="h-10 gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 font-medium text-white shadow-[0_8px_20px_rgba(37,99,235,0.3)] transition-all hover:from-blue-500 hover:to-sky-400 dark:shadow-[0_0_20px_rgba(37,99,235,0.45)]"
          >
            <Link2 className="h-4 w-4" />
            Compartilhar Arquivo
          </Button>
        </div>

        {/* Lista de Recursos Publicados */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="h-6 w-1 rounded-full bg-gradient-to-b from-sky-400 to-blue-600" />
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
              Recursos Publicados ({items.length})
            </h2>
          </div>

          {isLoading ? (
            <div className="flex h-44 items-center justify-center rounded-2xl border border-slate-200 bg-white/80 dark:border-white/10 dark:bg-[#0e131f]/60">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600 dark:text-sky-400" />
            </div>
          ) : items.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {items.map((item) => {
                const TypeIcon =
                  item.fileType === "video"
                    ? Film
                    : item.fileType === "photo"
                      ? ImageIcon
                      : FileText;

                const isCopied = copiedToken === item.token;

                return (
                  <div
                    key={item.id}
                    className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-[0_8px_30px_rgba(37,99,235,0.06)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400/60 dark:border-white/[0.08] dark:bg-[#0e131f]/90 dark:shadow-[0_8px_30px_rgb(0,0,0,0.4)] dark:hover:border-blue-500/40"
                  >
                    {/* Linha luminosa azul na base */}
                    <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-500 opacity-90" />

                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600 dark:border-blue-400/25 dark:bg-blue-500/15 dark:text-sky-400">
                          <TypeIcon className="h-6 w-6" />
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-white sm:text-base">
                              {item.title || item.fileName}
                            </h3>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                                item.enabled
                                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                                  : "border-slate-300 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  item.enabled
                                    ? "bg-emerald-500 dark:bg-emerald-400"
                                    : "bg-slate-400"
                                }`}
                              />
                              {item.enabled ? "ativo" : "pausado"}
                            </span>
                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-zinc-400">
                            <span>{prettyBytes(item.size ?? 0)}</span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1">
                              <Eye className="h-3.5 w-3.5" />
                              {item.views ?? 0} acessos
                            </span>
                            <span>•</span>
                            <span className="font-mono text-[11px] text-blue-600 dark:text-sky-400">
                              /s/{item.token}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Ações do Link */}
                    <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3 dark:border-white/[0.06]">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => handleCopyLink(item.token)}
                        className="h-8 gap-1.5 rounded-lg border border-blue-500/25 bg-blue-500/10 px-3 text-xs font-medium text-blue-700 hover:bg-blue-500/20 dark:text-blue-200 dark:hover:text-white"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                            Copiado!
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copiar Link
                          </>
                        )}
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => window.open(`/s/${item.token}`, "_blank")}
                        className="h-8 gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-700 hover:border-blue-400/50 hover:text-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:text-white"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Abrir
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 py-14 text-center dark:border-white/15 dark:bg-[#0e131f]/50">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <Share2 className="h-6 w-6" />
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Nenhum link compartilhado ainda
              </h3>
              <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-zinc-400">
                Vá até a aba de Arquivos e clique no ícone de compartilhar em
                qualquer mídia para gerar um link público.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}