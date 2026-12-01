import { type TelegramAccount } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, ChevronRight, Phone, Power } from "lucide-react";
import AccountDeleteDialog from "@/components/account-delete-dialog";
import { AccountDialog } from "@/components/account-dialog";
import { Button } from "@/components/ui/button";
import { Spoiler } from "spoiled";

interface AccountListProps {
  accounts: TelegramAccount[];
  onSelectAccount: (accountId: string) => void;
}

export function AccountList({ accounts, onSelectAccount }: AccountListProps) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {accounts.map((account) => {
        const isActive = account.status === "active" && !account.sleeping;
        const expirationLabel = isActive ? "24/01/2027" : "—";

        return (
          <div
            key={account.id}
            onClick={() => onSelectAccount(account.id)}
            className="group relative cursor-pointer overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-[0_8px_30px_rgba(37,99,235,0.06)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400/60 hover:bg-blue-50/30 dark:border-white/[0.08] dark:bg-[#0e131f]/90 dark:shadow-[0_8px_30px_rgb(0,0,0,0.4)] dark:hover:border-blue-500/40 dark:hover:bg-[#121929]"
          >
            {/* Brilho sutil interno em azul */}
            <div className="pointer-events-none absolute -bottom-10 left-1/2 h-24 w-4/5 -translate-x-1/2 rounded-full bg-blue-500/10 blur-2xl transition-opacity duration-300 group-hover:bg-blue-500/20 dark:bg-blue-600/15 dark:group-hover:bg-blue-500/25" />

            {/* Linha luminosa azul na borda inferior do card */}
            <div
              className={`absolute inset-x-0 bottom-0 h-[2px] ${
                isActive
                  ? "bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-500 opacity-95"
                  : "bg-gradient-to-r from-blue-300/60 via-sky-400/70 to-blue-300/60 opacity-80 dark:from-blue-900/40 dark:via-sky-700/60 dark:to-blue-900/40 dark:opacity-70"
              }`}
            />

            {/* Botão de excluir livre no canto superior direito */}
            <AccountDeleteDialog
              telegramId={account.id}
              className="absolute right-3 top-3 z-10 opacity-0 transition-opacity group-hover:opacity-100"
            />

            <div className="relative flex items-center gap-4">
              {/* Avatar circular com borda azul */}
              <div className="relative shrink-0">
                <div className="absolute -inset-0.5 rounded-full bg-gradient-to-tr from-blue-500/40 to-cyan-400/30 blur-[2px] dark:from-blue-600/60 dark:to-cyan-400/40" />
                <Avatar className="relative h-14 w-14 border border-blue-200 bg-blue-50 dark:border-blue-400/30 dark:bg-[#141c2e]">
                  <AvatarImage
                    src={
                      account.avatar
                        ? `data:image/jpeg;base64,${account.avatar}`
                        : undefined
                    }
                  />
                  <AvatarFallback className="bg-blue-100/80 text-lg font-semibold text-blue-700 dark:bg-[#151e33] dark:text-blue-100">
                    {account.name.slice(0, 1).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </div>

              {/* Informações centrais */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 pr-7">
                  <h3 className="truncate text-base font-semibold text-slate-900 dark:text-white">
                    {account.name}
                  </h3>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                      isActive
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                        : "border-blue-300/60 bg-blue-50 text-blue-600 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-300/80"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isActive
                          ? "bg-emerald-500 shadow-[0_0_6px_#10b981] dark:bg-emerald-400 dark:shadow-[0_0_6px_#34d399]"
                          : "bg-blue-400 dark:bg-sky-400/60"
                      }`}
                    />
                    {account.sleeping
                      ? "repouso"
                      : isActive
                        ? "ativa"
                        : "inativa"}
                  </span>

                  {/* Botão Ativar posicionado logo ao lado do status 'inativa' */}
                  {account.status === "inactive" && (
                    <div onClick={(e) => e.stopPropagation()}>
                      <AccountDialog>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 text-[11px] font-medium text-blue-700 hover:bg-blue-500/20 hover:text-blue-900 dark:bg-blue-500/15 dark:text-blue-200 dark:hover:bg-blue-500/25 dark:hover:text-white"
                        >
                          <Power className="mr-1 h-3 w-3 text-blue-600 dark:text-sky-400" />
                          Ativar
                        </Button>
                      </AccountDialog>
                    </div>
                  )}
                </div>

                {/* Telefone e Data de Expiração */}
                <div className="mt-2.5 space-y-1 text-xs text-slate-500 dark:text-zinc-400">
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-zinc-500" />
                    {isActive && account.phoneNumber ? (
                      <span className="font-mono text-slate-700 dark:text-zinc-300">
                        <Spoiler>{account.phoneNumber}</Spoiler>
                      </span>
                    ) : (
                      <span className="font-mono text-slate-400 dark:text-zinc-500">
                        -
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-zinc-500" />
                    <span>
                      Expira em:{" "}
                      <span className="font-medium text-slate-700 dark:font-normal dark:text-zinc-300">
                        {expirationLabel}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Botão circular '>' alinhado na base à direita */}
              <div className="flex shrink-0 flex-col items-end self-end">
                <button
                  type="button"
                  aria-label={`Abrir ${account.name}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition-colors group-hover:border-blue-400/50 group-hover:bg-blue-500/10 group-hover:text-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:group-hover:border-blue-400/40 dark:group-hover:bg-blue-500/20 dark:group-hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}