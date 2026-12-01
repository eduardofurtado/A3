"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import prettyBytes from "pretty-bytes";
import {
  ChevronRight,
  Download,
  Hash,
  Loader2,
  MessageSquare,
  Radio,
  Users,
} from "lucide-react";

import { AppShell, GlassPanel, SectionTitle } from "@/components/app-shell";
import AccountSelect from "@/components/account-select";
import AutomationDialog from "@/components/automation-dialog";
import ChatSelect from "@/components/chat-select";
import Files from "@/components/files";
import { MobileHeader } from "@/components/mobile/mobile-header";
import ParseLinkButton from "@/components/parse-link";
import { PlatformBindingShortcut } from "@/components/platform-binding-shortcut";
import { PlatformTelegramIcon } from "@/components/platform-telegram-icon";
import { SettingsDialog } from "@/components/settings-dialog";
import { Button } from "@/components/ui/button";
import { TooltipWrapper } from "@/components/ui/tooltip";
import useIsMobile from "@/hooks/use-is-mobile";
import { useSettings } from "@/hooks/use-settings";
import { useTelegramAccount } from "@/hooks/use-telegram-account";
import { useTelegramChat } from "@/hooks/use-telegram-chat";
import { useWebsocket } from "@/hooks/use-websocket";
import { type TelegramChat } from "@/lib/types";

export default function AccountPage() {
  const isMobile = useIsMobile();
  const searchParams = useSearchParams();
  const accountId = searchParams.get("id");
  const chatId = searchParams.get("chatId");
  const messageThreadId = searchParams.get("messageThreadId")
    ? Number(searchParams.get("messageThreadId"))
    : undefined;
  const link = searchParams.get("link") ?? undefined;

  const telegramAccount = useTelegramAccount();
  const {
    chat,
    chats,
    isLoading: chatsLoading,
    handleChatChange,
  } = useTelegramChat();

  const currentAccount = useMemo(
    () => telegramAccount.getAccounts().find((acc) => acc.id === accountId),
    [telegramAccount, accountId],
  );

  const showFiles = Boolean(accountId && (chatId || link));

  return (
    <AppShell
      section="accounts"
      title={currentAccount?.name ?? "Conta Telegram"}
      badge="Explorador"
      actions={
        <>
          <PlatformBindingShortcut />
          <SettingsDialog />
        </>
      }
    >
      {isMobile ? (
        <MobileHeader />
      ) : (
        <GlassPanel accent="bottom" className="sm:p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-blue-600 to-blue-700 shadow-[0_8px_20px_rgba(37,99,235,0.3)] dark:to-blue-800 dark:shadow-[0_0_25px_rgba(37,99,235,0.45)]">
                <PlatformTelegramIcon className="h-7 w-7 text-white" />
              </div>

              <div className="hidden h-10 w-px bg-slate-200 dark:bg-white/10 sm:block" />

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                    {chat?.name ??
                      currentAccount?.name ??
                      "Gerenciador de Chats"}
                  </h1>
                  <ConnectionBadge />
                  <DownloadSpeed />
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400 sm:text-sm">
                  {chat
                    ? "Visualizando mídias, documentos e downloads deste chat."
                    : "Escolha um canal ou grupo para explorar e baixar arquivos."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="w-full sm:w-auto">
                <AccountSelect {...telegramAccount} />
              </div>
              <ChatSelect disabled={!telegramAccount.accountId} />
              {!messageThreadId && <AutomationDialog />}
              {accountId && <ParseLinkButton accountId={accountId} />}
            </div>
          </div>
        </GlassPanel>
      )}

      {showFiles && accountId ? (
        <GlassPanel accent="none">
          <Files
            accountId={accountId}
            chatId={chatId ?? "-1"}
            messageThreadId={messageThreadId}
            link={link}
          />
        </GlassPanel>
      ) : !accountId ? (
        <EmptyPanel
          title="Nenhuma conta selecionada"
          description="Volte ao início e escolha uma conta do Telegram para ver os chats."
        >
          <Button asChild variant="outline" className="mt-5">
            <Link href="/">Escolher conta</Link>
          </Button>
        </EmptyPanel>
      ) : (
        <section className="space-y-4">
          <SectionTitle>
            Canais e grupos disponíveis ({chats.length})
          </SectionTitle>

          {chatsLoading ? (
            <div className="flex h-40 items-center justify-center rounded-2xl border border-slate-200 bg-white/80 text-slate-400 dark:border-white/10 dark:bg-[#0e131f]/60 dark:text-zinc-500">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : chats.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {chats.map((item) => (
                <ChatCard
                  key={item.id}
                  chat={item}
                  onSelect={() => handleChatChange(item.id)}
                />
              ))}
            </div>
          ) : (
            <EmptyPanel
              title="Nenhum chat encontrado"
              description="Busque um chat no seletor acima ou cole um link do Telegram para encontrar arquivos."
            />
          )}
        </section>
      )}
    </AppShell>
  );
}

function ConnectionBadge() {
  const { connectionStatus, reconnect, telegramConnectionState } =
    useWebsocket();

  if (!connectionStatus) return null;

  const liveOpen = connectionStatus === "Open";
  const telegramReady =
    !telegramConnectionState || telegramConnectionState === "ready";
  const healthy = liveOpen && telegramReady;

  const label = !liveOpen
    ? "Desconectado"
    : telegramReady
      ? "Conectado"
      : `Telegram: ${telegramConnectionState}`;

  const className = `inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
    healthy
      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
      : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
  }`;
  const dot = (
    <span
      className={`h-1.5 w-1.5 rounded-full ${
        healthy ? "bg-emerald-500 dark:bg-emerald-400" : "bg-amber-500"
      }`}
    />
  );

  if (!liveOpen) {
    return (
      <TooltipWrapper content="Atualizações em tempo real desconectadas — clique para reconectar">
        <button
          type="button"
          onClick={reconnect}
          aria-label="Reconectar atualizações em tempo real"
          className={`${className} cursor-pointer`}
        >
          {dot}
          {label}
        </button>
      </TooltipWrapper>
    );
  }

  return (
    <span className={className}>
      {dot}
      {label}
    </span>
  );
}

function DownloadSpeed() {
  const { accountDownloadSpeed } = useWebsocket();
  const { settings } = useSettings();

  if (!accountDownloadSpeed) return null;

  return (
    <TooltipWrapper content="Velocidade de download atual da conta">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-700 dark:text-sky-300">
        <Download className="h-3 w-3" />
        {`${prettyBytes(accountDownloadSpeed, { bits: settings?.speedUnits === "bits" })}/s`}
      </span>
    </TooltipWrapper>
  );
}

function ChatCard({
  chat,
  onSelect,
}: {
  chat: TelegramChat;
  onSelect: () => void;
}) {
  const ChatIcon =
    chat.type === "channel" ? Radio : chat.type === "group" ? Users : Hash;

  return (
    <button
      type="button"
      onClick={onSelect}
      className="group relative w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-5 text-left shadow-[0_8px_30px_rgba(37,99,235,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400/60 hover:bg-blue-50/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-white/[0.08] dark:bg-[#0e131f]/90 dark:shadow-[0_8px_30px_rgb(0,0,0,0.4)] dark:hover:border-blue-500/40 dark:hover:bg-[#121929]"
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
            {typeof chat.unreadCount === "number" && chat.unreadCount > 0 && (
              <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                {chat.unreadCount}
              </span>
            )}
          </div>
          <p className="mt-1 truncate text-xs text-slate-500 dark:text-zinc-400">
            {chat.lastMessage ?? "Clique para ver os arquivos"}
          </p>
        </div>

        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition-colors group-hover:border-blue-400/50 group-hover:bg-blue-500/10 group-hover:text-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:group-hover:border-blue-400/40 dark:group-hover:bg-blue-500/20 dark:group-hover:text-white"
        >
          <ChevronRight className="h-4 w-4" />
        </span>
      </div>
    </button>
  );
}

function EmptyPanel({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 py-14 text-center dark:border-white/15 dark:bg-[#0e131f]/50">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
        <MessageSquare className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-zinc-400">
        {description}
      </p>
      {children}
    </div>
  );
}
