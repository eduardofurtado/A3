"use client";

import { type FormEvent, type ReactNode, useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
  UserCheck,
  UserPlus,
} from "lucide-react";

import { AppBackground } from "@/components/app-shell";
import { PlatformTelegramIcon } from "@/components/platform-telegram-icon";
import ThemeToggleButton from "@/components/theme-toggle-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdminSession } from "@/hooks/use-admin-session";
import { HttpError } from "@/lib/api";

function authErrorMessage(failure: unknown, bootstrapMode: boolean): string {
  if (failure instanceof HttpError) {
    if (failure.status === 429) {
      return "Muitas tentativas. Aguarde um minuto e tente novamente.";
    }
    if (failure.status === 401 && !bootstrapMode) {
      return "Usuário ou senha inválidos.";
    }
  }
  return failure instanceof Error
    ? failure.message
    : "Não foi possível autenticar.";
}

const inputClass =
  "h-11 rounded-xl border-slate-200 bg-slate-50/80 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-blue-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-zinc-500";

const iconClass =
  "pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500";

export function AdminAuthGate({ children }: { children: ReactNode }) {
  const { status, session, sessionExpired, login, bootstrap } =
    useAdminSession();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [bootstrapToken, setBootstrapToken] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (status === "loading") {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center bg-slate-50 text-slate-900 dark:bg-[#070b14] dark:text-zinc-100">
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/20 blur-[120px]" />
        </div>
        <div className="relative z-10 flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-blue-600 to-blue-700 shadow-[0_10px_25px_rgba(37,99,235,0.35)]">
            <PlatformTelegramIcon className="h-7 w-7 text-white" />
          </div>
          <Loader2
            className="h-6 w-6 animate-spin text-blue-600 dark:text-sky-400"
            aria-label="Verificando sessão do administrador"
          />
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Verificando sessão...
          </p>
        </div>
      </div>
    );
  }

  if (status === "authenticated" && session) {
    return children;
  }

  // The server decides whether the first administrator still has to be created.
  const bootstrapMode = status === "bootstrap";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (bootstrapMode && password !== confirmPassword) {
      setError("As senhas digitadas não coincidem.");
      return;
    }

    setBusy(true);
    try {
      if (bootstrapMode) {
        await bootstrap(bootstrapToken, username, password);
      } else {
        await login(username, password);
      }
      setPassword("");
      setConfirmPassword("");
      setBootstrapToken("");
    } catch (failure) {
      setError(authErrorMessage(failure, bootstrapMode));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-x-hidden bg-slate-50 text-slate-900 selection:bg-blue-500/20 dark:bg-[#070b14] dark:text-zinc-100 dark:selection:bg-blue-500/30">
      <AppBackground />

      <header className="relative z-20 flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2.5">
          <PlatformTelegramIcon className="h-5 w-5 text-blue-600 dark:text-sky-400" />
          <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
            Telegram Files
          </span>
        </div>
        <ThemeToggleButton />
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 items-center justify-center px-4 py-8">
        <div className="relative w-full overflow-hidden rounded-3xl border border-slate-200/90 bg-white/95 p-7 shadow-[0_20px_50px_rgba(37,99,235,0.12)] backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0e131f]/90 dark:shadow-[0_20px_50px_rgba(0,0,0,0.65)] sm:p-9">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-500" />

          <div className="flex flex-col items-center text-center">
            <div
              role="img"
              aria-label="Telegram Files logo"
              className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-blue-600 to-blue-700 shadow-[0_10px_25px_rgba(37,99,235,0.35)] dark:to-blue-800 dark:shadow-[0_0_30px_rgba(37,99,235,0.45)]"
            >
              {bootstrapMode ? (
                <UserPlus className="h-8 w-8 text-white" aria-hidden="true" />
              ) : (
                <Lock className="h-8 w-8 text-white" aria-hidden="true" />
              )}
            </div>

            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-blue-500/25 bg-blue-500/10 px-3 py-0.5 text-[11px] font-medium text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300">
              <KeyRound className="h-3 w-3" />
              {bootstrapMode ? "Primeiro acesso" : "Acesso restrito"}
            </span>

            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              {bootstrapMode
                ? "Criar o primeiro administrador"
                : "Entrar no painel"}
            </h1>

            <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-zinc-400">
              {bootstrapMode
                ? "Use o código de uso único exibido no terminal da API. O primeiro administrador só pode ser criado a partir da própria máquina ou da mesma rede local."
                : "Informe seu usuário e senha de administrador para gerenciar contas, downloads e links compartilhados."}
            </p>
          </div>

          <form onSubmit={submit} className="mt-7 space-y-4">
            {sessionExpired && (
              <p
                role="alert"
                className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-700 dark:text-amber-300"
              >
                Sua sessão expirou ou foi revogada. Entre novamente.
              </p>
            )}

            {bootstrapMode && (
              <div className="space-y-1.5">
                <Label
                  htmlFor="bootstrap-token"
                  className="text-xs font-medium text-slate-700 dark:text-zinc-300"
                >
                  Código de uso único
                </Label>
                <div className="relative">
                  <KeyRound className={iconClass} />
                  <Input
                    id="bootstrap-token"
                    name="bootstrapToken"
                    autoComplete="off"
                    value={bootstrapToken}
                    onChange={(event) => setBootstrapToken(event.target.value)}
                    required
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label
                htmlFor="admin-username"
                className="text-xs font-medium text-slate-700 dark:text-zinc-300"
              >
                Usuário
              </Label>
              <div className="relative">
                <UserCheck className={iconClass} />
                <Input
                  id="admin-username"
                  name="username"
                  autoComplete="username"
                  placeholder="admin"
                  minLength={3}
                  maxLength={64}
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  required
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="admin-password"
                className="text-xs font-medium text-slate-700 dark:text-zinc-300"
              >
                Senha
              </Label>
              <div className="relative">
                <Lock className={iconClass} />
                <Input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    bootstrapMode ? "new-password" : "current-password"
                  }
                  placeholder="••••••••••••"
                  minLength={12}
                  maxLength={256}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-zinc-400 dark:hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {bootstrapMode && (
              <div className="space-y-1.5">
                <Label
                  htmlFor="admin-confirm-password"
                  className="text-xs font-medium text-slate-700 dark:text-zinc-300"
                >
                  Confirmar senha
                </Label>
                <div className="relative">
                  <ShieldCheck className={iconClass} />
                  <Input
                    id="admin-confirm-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="••••••••••••"
                    minLength={12}
                    maxLength={256}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400"
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={busy}
              className="mt-2 h-11 w-full gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(37,99,235,0.3)] transition-all hover:from-blue-500 hover:to-sky-400 dark:shadow-[0_0_24px_rgba(37,99,235,0.45)]"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {bootstrapMode ? "Criando administrador..." : "Entrando..."}
                </>
              ) : (
                <>
                  {bootstrapMode ? "Criar administrador" : "Entrar"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>
        </div>
      </main>

      <footer className="relative z-10 py-4 text-center text-[11px] text-slate-400 dark:text-zinc-500">
        Telegram Files Manager • Painel administrativo
      </footer>
    </div>
  );
}
