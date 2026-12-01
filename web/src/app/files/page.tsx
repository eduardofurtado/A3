"use client";

import { FolderKanban } from "lucide-react";

import { AppShell, GlassPanel, PageHero } from "@/components/app-shell";
import Files from "@/components/files";

export default function AllFilesPage() {
  return (
    <AppShell section="files" badge="Arquivos">
      <PageHero
        icon={<FolderKanban />}
        title="Todos os Arquivos"
        description="Arquivos de todas as contas e chats, com filtros, downloads e transferências."
      />
      <GlassPanel accent="top">
        <Files accountId="-1" chatId="-1" />
      </GlassPanel>
    </AppShell>
  );
}
