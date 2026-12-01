"use client";

import React, { useState } from "react";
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

import { PlatformTelegramIcon } from "@/components/platform-telegram-icon";
import ThemeToggleButton from "@/components/theme-toggle-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdminSession } from "@/hooks/use-admin-session";

export function AdminAuthGate({ children }: { children: React.ReactNode }) {
  const session = useAdminSession() as {
    status?: "loading" | "authenticated" | "unauthenticated" | "bootstrap" | string;
    authenticated?: boolean;
    loading?: boolean;
    login?: (password: string, username?: string) => Promise<void>;
    bootstrap?: (password: string, username?: string) => Promise<void>;
  };

  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isRegister, setIsRegister] = useState(false);

  const isLoading =
    session.status === "loading" || Boolean(session.loading);

  const isAuthenticated =
    session.status === "authenticated" || Boolean(session.authenticated);

  if (isLoading) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center bg-slate-50 text-slate-900 dark:bg-[#070b14] dark:text-zinc-100">
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/20 blur-[120px]" />
        </div>
        <div className="relative z-10 flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-blue-600 to-blue-700 shadow-[0_10px_25px_rgba(37,99,235,0.35)]">
            <PlatformTelegramIcon className="h-7 w-7 text-white" />
          </div>
          <Loader2 className="h-6 w-6 animate-spin text-blue-600 dark:text-sky-400" />
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Verificando sessão...
          </p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <>{children}</>;
  }

  const toggleMode = () => {
    setErrorMsg(null);
    setConfirmPassword("");
    setIsRegister((prev) => !prev);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!password.trim()) {
      setErrorMsg("Informe a senha de acesso.");
      return;
    }

    if (isRegister && password !== confirmPassword) {
      setErrorMsg("As senhas digitadas não coincidem.");
      return;
    }

    setSubmitting(true);
    try {
      if (isRegister && session.bootstrap) {
        await session.bootstrap(password, username);
      } else if (session.login) {
        await session.login(password, username);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Não foi possível autenticar. Verifique sua senha.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-x-hidden bg-slate-50 text-slate-900 selection:bg-blue-500/20 dark:bg-[#070b14] dark:text-zinc-100 dark:selection:bg-blue-500/30">
      {/* Iluminação radial azul de fundo (Claro e Escuro) */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-[440px] w-[440px] rounded-full bg-blue-400/25 blur-[120px] dark:bg-blue-700/25" />
        <div className="absolute -bottom-32 -right-24 h-[480px] w-[480px] rounded-full bg-sky-300/25 blur-[130px] dark:bg-sky-600/20" />
        <div className="absolute left-1/2 top-1/2 h-[340px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-200/30 blur-[120px] dark:bg-blue-900/20" />
      </div>

      {/* Topo discreto com alternador de tema */}
      <header className="relative z-20 flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2.5">
          <PlatformTelegramIcon className="h-5 w-5 text-blue-600 dark:text-sky-400" />
          <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
            Telegram Files
          </span>
        </div>

        <ThemeToggleButton />
      </header>

      {/* Card Central */}
      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 items-center justify-center px-4 py-8">
        <div className="relative w-full overflow-hidden rounded-3xl border border-slate-200/90 bg-white/95 p-7 shadow-[0_20px_50px_rgba(37,99,235,0.12)] backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0e131f]/90 dark:shadow-[0_20px_50px_rgba(0,0,0,0.65)] sm:p-9">
          {/* Linha luminosa azul no topo do card */}
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-500" />

          {/* Ícone e Título */}
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-blue-600 to-blue-700 shadow-[0_10px_25px_rgba(37,99,235,0.35)] dark:to-blue-800 dark:shadow-[0_0_30px_rgba(37,99,235,0.45)]">
              {isRegister ? (
                <UserPlus className="h-8 w-8 text-white" />
              ) : (
                <Lock className="h-8 w-8 text-white" />
              )}
            </div>

            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-blue-500/25 bg-blue-500/10 px-3 py-0.5 text-[11px] font-medium text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300">
              <KeyRound className="h-3 w-3" />
              {isRegister ? "Novo Cadastro" : "Acesso Restrito"}
            </span>

            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              {isRegister ? "Criar Acesso" : "Entrar no Painel"}
            </h1>

            <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-zinc-400">
              {isRegister
                ? "Crie um usuário e senha de administrador para acessar o painel."
                : "Digite sua senha de administrador para gerenciar contas, downloads e links compartilhados."}
            </p>
          </div>

          {/* Formulário */}
          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="admin-user"
                className="text-xs font-medium text-slate-700 dark:text-zinc-300"
              >
                Usuário
              </Label>
              <div className="relative">
                <UserCheck className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
                <Input
                  id="admin-user"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  placeholder="admin"
                  className="h-11 rounded-xl border-slate-200 bg-slate-50/80 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-blue-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-zinc-500"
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
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
                <Input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={
                    isRegister ? "new-password" : "current-password"
                  }
                  placeholder="••••••••"
                  className="h-11 rounded-xl border-slate-200 bg-slate-50/80 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-blue-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-zinc-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Mostrar ou ocultar senha"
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

            {isRegister && (
              <div className="space-y-1.5">
                <Label
                  htmlFor="admin-confirm-password"
                  className="text-xs font-medium text-slate-700 dark:text-zinc-300"
                >
                  Confirmar Senha
                </Label>
                <div className="relative">
                  <ShieldCheck className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
                  <Input
                    id="admin-confirm-password"
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    className="h-11 rounded-xl border-slate-200 bg-slate-50/80 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-blue-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-zinc-500"
                  />
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400">
                {errorMsg}
              </div>
            )}

            <Button
              type="submit"
              disabled={submitting}
              className="mt-2 h-11 w-full gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(37,99,235,0.3)] transition-all hover:from-blue-500 hover:to-sky-400 dark:shadow-[0_0_24px_rgba(37,99,235,0.45)]"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {isRegister ? "Criando acesso..." : "Entrando..."}
                </>
              ) : (
                <>
                  {isRegister ? "Salvar e Acessar Painel" : "Entrar"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>

            {/* Botão secundário visível para alternar entre Criar Acesso e Entrar */}
            <Button
              type="button"
              variant="outline"
              onClick={toggleMode}
              className="h-10 w-full gap-2 rounded-xl border-blue-500/25 bg-blue-500/5 text-xs font-semibold text-blue-600 hover:bg-blue-500/15 hover:text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-sky-400 dark:hover:bg-blue-500/20 dark:hover:text-sky-300"
            >
              {isRegister ? (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  Já tenho acesso • Fazer Login
                </>
              ) : (
                <>
                  <UserPlus className="h-3.5 w-3.5" />
                  Criar Acesso
                </>
              )}
            </Button>
          </form>
        </div>
      </main>

      {/* Rodapé discreto */}
      <footer className="relative z-10 py-4 text-center text-[11px] text-slate-400 dark:text-zinc-500">
        Telegram Files Manager • Painel Administrativo
      </footer>
    </div>
  );
}