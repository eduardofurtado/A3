"use client";

import React, { useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import useSWR from "swr";
import {
  ArrowLeft,
  ChevronRight,
  FolderKanban,
  Hash,
  MessageSquare,
  Radio,
  Share2,
  Users,
  Workflow,
} from "lucide-react";

import Files from "@/components/files";
import ParseLinkButton from "@/components/parse-link";
import { PlatformTelegramIcon } from "@/components/platform-telegram-icon";
import ThemeToggleButton from "@/components/theme-toggle-button";
import { Button } from "@/components/ui/button";
import { useTelegramAccount } from "@/hooks/use-telegram-account";
import { type TelegramChat } from "@/lib/types";

export default function AccountPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const accountId = searchParams.get("id");
  const chatId = searchParams.get("chatId");
  const messageThreadId = searchParams.get("messageThreadId")
    ? Number(searchParams.get("messageThreadId"))
    : undefined;
  const link = searchParams.get("link") ?? undefined;

  const { getAccounts, handleAccountChange } = useTelegramAccount();
  const accounts = getAccounts();

  const currentAccount = useMemo(
    () => accounts.find((acc) => acc.id === accountId) ?? accounts[0],
    [accounts, accountId],
  );

  const activeAccountId = accountId ?? currentAccount?.id ?? "1001";

  const { data: chats = [] } = useSWR<TelegramChat[]>(
    activeAccountId ? `/telegram/${activeAccountId}/chats` : null,
  );

  const currentChat = useMemo(
    () => chats.find((c) => c.id === chatId),
    [chats, chatId],
  );

  const handleSelectChat = (targetChatId: string) => {
    router.push(`/accounts?id=${activeAccountId}&chatId=${targetChatId}`);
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
                {currentAccount?.name ?? "Conta Telegram"}
              </span>
              <span className="hidden rounded-full border border-blue-500/25 bg-blue-500/10 px-2 py-0.5 text-[10px] font-medium text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300 md:inline-block">
                Explorador
              </span>
            </div>
          </div>

          <nav className="flex items-center gap-1 sm:gap-2">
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
      <main className="relative z-10 container mx-auto max-w-6xl space-y-7 px-4 py-8">
        {/* Hero / Barra de Contexto da Conta e Chat */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-[0_8px_30px_rgba(37,99,235,0.06)] backdrop-blur-md dark:border-white/[0.08] dark:bg-[#0e131f]/90 dark:shadow-[0_8px_30px_rgb(0,0,0,0.4)]">
          {/* Linha luminosa azul na base */}
          <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-500 opacity-90" />

          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-blue-600 to-blue-700 shadow-[0_8px_20px_rgba(37,99,235,0.3)] dark:to-blue-800 dark:shadow-[0_0_25px_rgba(37,99,235,0.45)]">
                <PlatformTelegramIcon className="h-7 w-7 text-white" />
              </div>

              <div className="hidden h-10 w-px bg-slate-200 dark:bg-white/10 sm:block" />

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                    {currentChat
                      ? currentChat.name
                      : currentAccount?.name ?? "Gerenciador de Chats"}
                  </h1>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                    Conectado
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400 sm:text-sm">
                  {currentChat
                    ? "Visualizando mídias, documentos e downloads deste canal."
                    : "Escolha um canal ou grupo abaixo para explorar e baixar arquivos."}
                </p>
              </div>
            </div>

            {/* Seletores Rápidos + Botão de Link */}
            <div className="flex flex-wrap items-center gap-2.5">
              {accounts.length > 0 && (
                <select
                  aria-label="Selecionar Conta"
                  value={activeAccountId}
                  onChange={(e) => handleAccountChange(e.target.value)}
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50/90 px-3 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#141c2e] dark:text-zinc-200"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name}
                    </option>
                  ))}
                </select>
              )}

              {chats.length > 0 && (
                <select
                  aria-label="Selecionar Chat"
                  value={chatId ?? ""}
                  onChange={(e) => {
                    if (e.target.value) {
                      handleSelectChat(e.target.value);
                    } else {
                      router.push(`/accounts?id=${activeAccountId}`);
                    }
                  }}
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50/90 px-3 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#141c2e] dark:text-zinc-200"
                >
                  <option value="">Todos os chats...</option>
                  {chats.map((chat) => (
                    <option key={chat.id} value={chat.id}>
                      {chat.name}
                    </option>
                  ))}
                </select>
              )}

              {activeAccountId && <ParseLinkButton accountId={activeAccountId} />}
            </div>
          </div>
        </div>

        {/* Conteúdo Dinâmico: Tabela de Arquivos OU Lista de Chats */}
        {(accountId && chatId) || (accountId && link) ? (
          <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-[0_8px_30px_rgba(37,99,235,0.05)] backdrop-blur-md dark:border-white/[0.08] dark:bg-[#0e131f]/90 dark:shadow-none sm:p-6">
            <Files
              accountId={accountId}
              chatId={chatId ?? "-1"}
              messageThreadId={messageThreadId}
              link={link}
            />
          </div>
        ) : (
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="h-6 w-1 rounded-full bg-gradient-to-b from-sky-400 to-blue-600" />
              <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                Canais e Grupos Disponíveis ({chats.length})
              </h2>
            </div>

            {chats.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {chats.map((chat) => {
                  const ChatIcon =
                    chat.type === "channel"
                      ? Radio
                      : chat.type === "group"
                        ? Users
                        : Hash;

                  return (
                    <div
                      key={chat.id}
                      onClick={() => handleSelectChat(chat.id)}
                      className="group relative cursor-pointer overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-[0_8px_30px_rgba(37,99,235,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400/60 hover:bg-blue-50/30 dark:border-white/[0.08] dark:bg-[#0e131f]/90 dark:shadow-[0_8px_30px_rgb(0,0,0,0.4)] dark:hover:border-blue-500/40 dark:hover:bg-[#121929]"
                    >
                      <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-500 opacity-85" />

                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600 dark:border-blue-400/25 dark:bg-blue-500/15 dark:text-sky-400">
                          <ChatIcon className="h-6 w-6" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="truncate text-base font-semibold text-slate-900 dark:text-white">
                              {chat.name}
                            </h3>
                            {typeof chat.unreadCount === "number" &&
                              chat.unreadCount > 0 && (
                                <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                                  {chat.unreadCount}
                                </span>
                              )}
                          </div>

                          <p className="mt-1 truncate text-xs text-slate-500 dark:text-zinc-400">
                            {chat.lastMessage ?? "Clique para ver os arquivos"}
                          </p>
                        </div>

                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition-colors group-hover:border-blue-400/50 group-hover:bg-blue-500/10 group-hover:text-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:group-hover:border-blue-400/40 dark:group-hover:bg-blue-500/20 dark:group-hover:text-white">
                          <ChevronRight className="h-4 w-4" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 py-14 text-center dark:border-white/15 dark:bg-[#0e131f]/50">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  <MessageSquare className="h-6 w-6" />
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Nenhum chat encontrado
                </h3>
                <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-zinc-400">
                  Selecione um chat no menu acima ou cole um link do Telegram
                  para buscar arquivos.
                </p>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}