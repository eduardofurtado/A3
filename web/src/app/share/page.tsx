"use client";

import Link from "next/link";
import { Info, Link2, Share2 } from "lucide-react";

import {
  AppShell,
  GlassPanel,
  PageHero,
  primaryGradientButtonClass,
} from "@/components/app-shell";
import { PlatformBinding } from "@/components/platform-binding";
import { PublishedResources } from "@/components/published-resources";
import { SharePublicationRules } from "@/components/share-publication-rules";
import { Button } from "@/components/ui/button";
import { useShareEnabled } from "@/hooks/use-share-enabled";

export default function SharePage() {
  const shareEnabled = useShareEnabled();

  return (
    <AppShell section="share" badge="Links & Publicações">
      <PageHero
        icon={<Share2 />}
        title="Compartilhamento & Links"
        description="Vincule este nó à plataforma Telegram Seed, defina as regras de publicação e gerencie os recursos publicados."
      >
        {shareEnabled && (
          <Button asChild className={primaryGradientButtonClass}>
            <Link href="/files">
              <Link2 className="h-4 w-4" />
              Compartilhar Arquivo
            </Link>
          </Button>
        )}
      </PageHero>

      {shareEnabled ? (
        <>
          <PlatformBinding />
          <SharePublicationRules />
          <GlassPanel accent="top">
            <PublishedResources />
          </GlassPanel>
        </>
      ) : (
        <GlassPanel accent="top">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-500/25 bg-blue-500/10 text-blue-600 dark:text-sky-400">
              <Info className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Compartilhamento desativado
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-zinc-400">
                O módulo de compartilhamento está desligado neste servidor. Para
                ativá-lo, defina <code>SHARE_ENABLED=true</code> nas variáveis
                de ambiente da API e reinicie o serviço.
              </p>
            </div>
          </div>
        </GlassPanel>
      )}
    </AppShell>
  );
}
