# Roteiro do vídeo em 3 partes (máximo 20 min)

O vídeo pode ter **até 20 minutos**. Este roteiro mira em **cerca de 13 minutos**, deixando folga
para pausas e imprevistos. Os tempos abaixo são **limites por trecho**, não metas: se terminar
antes, ótimo. Itens marcados com *(cortável)* podem sair se a parte passar do limite.

Sorteio feito em 29/11/2026 às 23:03:08:

| Parte | Apresentador | Duração alvo | Limite | Conteúdo |
|-------|--------------|--------------|--------|----------|
| 1 | **Eduardo** | ≈ 4 min 20 | 6 min | Contexto, sistema rodando, plano de testes e riscos |
| 2 | **Matheus** | ≈ 4 min | 6 min | Caixa-preta, caixa-branca, testes automatizados e cobertura |
| 3 | **Kayke** | ≈ 4 min 50 | 7 min | Inspeção, Jira, antes e depois, decisão e encerramento |
| | **Total** | **≈ 13 min** | **20 min** | |

> **Regra da disciplina:** todos se apresentam e participam, e o vídeo tem que ser 100% feito
> pelo grupo. Aqui só estão as telas e os fatos a citar: cada um fala com as próprias palavras.

Pasta do projeto usada nos comandos:

```bash
P=/home/eduardo/telegram-files/.claude/worktrees/automated-tests-c8bb5e
```

---

## Instruções de gravação (valem para as 3 partes)

**Onde gravar:** o sistema, o Docker e os testes estão no computador do Eduardo. O mais simples
é gravar as 3 partes nele, cada um narrando a sua. Quem gravar em outro computador precisa de
uma cópia do projeto funcionando ou pode usar gravações de tela feitas pelo Eduardo.

**Programa:** OBS Studio (grátis) ou a Xbox Game Bar do Windows (**Win + Alt + R** começa e para).

**Configuração no OBS:**
1. Configurações → Vídeo: resolução **1920×1080**, **30 FPS**.
2. Configurações → Saída: formato **MKV** (não perde o vídeo se travar); depois use
   Arquivo → Remux para gerar o MP4.
3. Fonte: **Captura de tela** (tela inteira) + **Áudio do microfone**.
4. Grave 10 segundos de teste e ouça: volume da voz e nitidez da tela.

**Antes de apertar gravar:**
- Fechar WhatsApp, e-mail e notificações (Windows: Assistente de foco ligado).
- Aumentar a fonte do terminal e do VS Code (Ctrl + `+`) para ficar legível no vídeo.
- Deixar abertas só as janelas da sua parte, na ordem em que vão aparecer.
- Rodar antes, fora da gravação, os comandos demorados da sua parte, para só mostrar o resultado.

**Durante a gravação:**
- Comece dizendo seu nome e o que vai mostrar.
- Pause (OBS: botão Pausar) enquanto um comando demora; ninguém precisa ver a espera.
- Se errar, pare e repita só aquele trecho; depois corta na edição.
- Fique de olho no relógio do OBS: se passar do limite da sua parte, pule os itens *(cortável)*.

**Entrega do arquivo:** `parte1-eduardo.mp4`, `parte2-matheus.mp4`, `parte3-kayke.mp4`.
Para juntar: Clipchamp (vem no Windows) → arrastar os 3 arquivos em ordem → Exportar 1080p.
**Conferir que o total não passou de 20 minutos.**

---

## Parte 1 · Eduardo (≈ 4 min 20, limite 6 min)

### Preparar antes de gravar
- [ ] Docker Desktop aberto.
- [ ] Navegador com 2 abas: https://github.com/jarvis2f/telegram-files e o documento do Checkpoint.
- [ ] Diagrama de arquitetura do grupo aberto.
- [ ] 2 terminais abertos na pasta `$P`.
- [ ] Frontend **parado** (para mostrar ele subindo): se estiver rodando, `pkill -f "next dev"`.

### Sequência
1. **Abertura do grupo (0:20).** Apresentar o trabalho e o nome do sistema. Os outros dois
   se apresentam no começo das suas partes.
2. **GitHub (0:30).** Licença **MIT**, **≈ 2.400 stars**, linguagem **Java**, e por que foi
   escolhido: Java + Vert.x no backend, Next.js/React no frontend, SQLite, Docker.
3. **Arquitetura (0:30).** Diagrama: navegador → Next.js → API HTTP/WebSocket (Vert.x) →
   TDLib → Telegram; dados em SQLite.
4. **Sistema rodando (1:00).**
   Terminal 1:
   ```bash
   docker restart tf-api-dev && docker logs -f tf-api-dev
   ```
   Mostrar **`Start success! version: 0.4.1`** e `Ctrl+C` (o servidor continua rodando).
   Terminal 2:
   ```bash
   cd $P/web && PATH=$HOME/.local/node/bin:$PATH npm run dev
   ```
   Abrir http://localhost:3000, fazer **login** e mostrar a Visão Geral.
5. **Documentação (0:20)** *(cortável)*. `README.md` e a principal dificuldade
   (TDLib compilada para Alpine, por isso o backend roda em Docker).
6. **Plano de testes e matriz de rastreabilidade (1:00).** Escopo, critérios de aceitação e
   2 requisitos: RF-01 → CT-01/CT-02; R-05 → CT-13.
7. **Riscos e bug hunt (0:40).** Matriz Probabilidade × Impacto e os defeitos principais:
   TF-1 XSS (Semgrep), TF-3 NullPointerException (SpotBugs), TF-2 senhas padrão.

**Fechamento:** passar a palavra para o Matheus.
**Ao terminar:** deixar o backend e o frontend **rodando** para a parte 2.

---

## Parte 2 · Matheus (≈ 4 min, limite 6 min)

### Preparar antes de gravar
- [ ] Backend e frontend rodando (http://localhost:3000 abre).
- [ ] Código original pronto: `ls $P/relatorio-testes/video/build-antes`
      (se não existir: `$P/relatorio-testes/video/preparar-antes.sh`).
- [ ] **Rodar antes, fora da gravação** (≈ 1 min), para os relatórios já existirem:
      ```bash
      cd $P/api && ./gradlew --init-script ../relatorio-testes/inspecao/config/jacoco-html.init.gradle test jacocoTestReport
      ```
- [ ] Documento aberto na seção 3 (tabela de casos de teste) e VS Code na pasta `$P`.

### Sequência
1. **Apresentação (0:10).** Nome e o que vai mostrar.
2. **Caixa-preta (1:00).** Tabela de casos (entrada, ação, esperado, obtido, status).
   - **Teste que PASSA**, no navegador: senha errada → "Usuário ou senha inválidos." → senha certa → painel.
   - **Teste que FALHA**, no código original (leva poucos segundos):
     ```bash
     cd $P/relatorio-testes/video/build-antes/api && ./gradlew test --tests 'telegram.files.TelegramVerticleRemoveFileTest'
     ```
     Mostrar **`FAILED`** e **`NullPointerException`**. No código corrigido:
     ```bash
     cd $P/api && ./gradlew test --tests 'telegram.files.TelegramVerticleRemoveFileTest'
     ```
     Mostrar **`BUILD SUCCESSFUL`**.
3. **Caixa-branca (1:00).** As duas versões do `isPrivateHost` lado a lado:
   ```bash
   code --diff $P/relatorio-testes/video/build-antes/api/src/main/java/telegram/files/share/ShareConfiguration.java $P/api/src/main/java/telegram/files/share/ShareConfiguration.java
   ```
   Complexidade ciclomática da versão original: **33** (decisões + 1). Mostrar o teste
   `ShareConfigurationPrivateHostTest.java` (**46 casos**).
4. **Estrutura dos testes (0:20)** *(cortável)*. `api/src/test/java/telegram/files` no VS Code.
5. **Resultado dos testes (0:50).**
   ```bash
   explorer.exe "$(wslpath -w $P/api/build/reports/tests/test/index.html)"
   ```
   **273 testes, 0 falhas**. Frontend *(cortável)*:
   ```bash
   cd $P/web && PATH=$HOME/.local/node/bin:$PATH npx vitest run
   ```
   **51 passed**.
6. **Cobertura JaCoCo (0:40).**
   ```bash
   explorer.exe "$(wslpath -w $P/api/build/reports/jacoco/test/html/index.html)"
   ```
   **40,9% das linhas, 30,2% dos desvios, 73,2% das classes**.

**Fechamento:** passar a palavra para o Kayke.

---

## Parte 3 · Kayke (≈ 4 min 50, limite 7 min)

### Preparar antes de gravar
- [ ] VS Code com o SonarLint instalado e `api/src/main/java/telegram/files/HttpVerticle.java` aberto.
- [ ] Board do Jira com os 18 tickets importados (`relatorio-testes/jira-tickets.csv`).
- [ ] Documento aberto nas seções 7, 8.4 e no cronograma, ou a apresentação de slides.
- [ ] Prints dos posts no LinkedIn.
- [ ] Relatórios de inspeção já abertos no navegador (não precisa rodar ao vivo):
      ```bash
      explorer.exe "$(wslpath -w $P/relatorio-testes/inspecao/antes/spotbugs.html)"
      explorer.exe "$(wslpath -w $P/relatorio-testes/inspecao/antes/checkstyle.html)"
      ```

### Sequência
1. **Apresentação (0:10).** Nome e o que vai mostrar.
2. **Inspeção estática (1:20).** Painel **Problems** do SonarLint e os relatórios de
   SpotBugs e Checkstyle. Crítico × cosmético: críticos TF-1 (XSS), TF-2 (senhas padrão),
   TF-3 (NullPointerException); cosméticos 369 números mágicos; falso positivo: cookies "sem HttpOnly".
3. **Jira (0:40).** Board To Do / In Progress / Done. TF-1 em Highest (qualquer pessoa num
   canal executaria JavaScript no painel); TF-11 (Docker como root) no backlog: custo alto, já mitigado.
4. **Antes e depois (0:50).** 3 ajustes no diff do VS Code (aba Source Control): senhas do
   `docker-compose.yaml`, `getFiles` (32 → 3) e legenda como texto (`file-extra.tsx`).
   Depois a tabela 8.4: Checkstyle 683 → 587, SpotBugs 136 → 125, complexidade 33 → 29,
   senhas hardcoded 4 → 0.
5. **Quality decision (0:40).** Critérios: funcionais 15/15 ✔, automatizados sem falhas ✔,
   cobertura > 60% ✘ (40,9%), vulnerabilidades críticas corrigidas ✔. Dizer a decisão do grupo.
6. **Plano de evolução e lições (0:30).** Docker sem root, mais cobertura de desvios, e uma
   lição aprendida do grupo.
7. **Encerramento (0:40).** Prints do LinkedIn, cronograma concluído *(cortável)* e agradecimentos.

---

### Se algo der errado

| Problema | Solução |
|----------|---------|
| `docker: command not found` | Abrir o Docker Desktop e esperar ficar verde |
| Porta 3000 ocupada | `pkill -f "next dev"` e rodar `npm run dev` de novo |
| Testes falham com `TELEGRAM_API_ID is not set` | Falta o arquivo `$P/.env.test` |
| `build-antes` sumiu | `$P/relatorio-testes/video/preparar-antes.sh` |
| Backend sem as correções novas | `cd $P/api && ./gradlew shadowJar && docker restart tf-api-dev` |
