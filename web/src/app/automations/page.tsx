"use client";

import { Workflow } from "lucide-react";

import {
  AppShell,
  GlassPanel,
  PageHero,
  SectionTitle,
} from "@/components/app-shell";
import { AutomationOverview } from "@/components/automation-overview";

export default function AutomationsPage() {
  return (
    <AppShell section="automations" badge="Regras & Fluxos">
      <PageHero
        icon={<Workflow />}
        title="Automações de Download"
        description="Configure regras de pré-carregamento, download automático e organização de pastas por canal."
      />

      <section className="space-y-4">
        <SectionTitle>Canais monitorados</SectionTitle>
        <GlassPanel accent="top">
          <AutomationOverview />
        </GlassPanel>
      </section>
    </AppShell>
  );
}
