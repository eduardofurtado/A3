# Roteiro de gravação · Vídeo do Relatório Final (20 min)

Guia do que **abrir, executar e mostrar** em cada parte, na ordem do roteiro da professora.
As falas são de vocês: aqui há só os **pontos a mencionar** (números e fatos do projeto).

> **Regra da disciplina:** todos os integrantes precisam se apresentar e participar, e o vídeo
> tem que ser 100% feito pelo grupo ("qualquer indício de IA, o vídeo será desconsiderado").
> Falem com as próprias palavras, sem ler texto pronto.

Pasta do projeto (abreviada como `$P` abaixo):

```bash
P=/home/eduardo/telegram-files/.claude/worktrees/automated-tests-c8bb5e
```

---

## 0. Antes de gravar (checklist, fora do vídeo)

| # | Item | Situação |
|---|------|----------|
| 1 | Diagrama de arquitetura (Front, Back, BD), **feito pelo grupo** | ⬜ falta |
| 2 | Plano de Testes, Matriz de Rastreabilidade e matriz Probabilidade × Impacto (checkpoints anteriores) | ⬜ conferir |
| 3 | Board do Jira: importar `relatorio-testes/jira-tickets.csv` e mover os cards (To Do / Done) | ⬜ falta |
| 4 | SonarLint instalado no VS Code (extensão "SonarQube for IDE") com o projeto aberto | ⬜ falta |
| 5 | Prints dos posts no LinkedIn e o cronograma | ⬜ falta |
| 6 | Mudanças commitadas (hoje há arquivos alterados sem commit) | ⬜ falta |
| 7 | Preparar o código original para a demonstração do bug: `$P/relatorio-testes/video/preparar-antes.sh` | ✅ pronto |
| 8 | Abrir o **Docker Desktop** no Windows (sem ele, o comando `docker` não existe no Ubuntu) | ✅ feito |
| 9 | Atualizar o backend com as correções: `cd $P/api && ./gradlew shadowJar && docker restart tf-api-dev` | ✅ feito (administrador já criado: entrar com o usuário e senha de vocês) |
| 10 | Fechar notificações e abas pessoais; aumentar a fonte do terminal e do VS Code | ⬜ |

Deixem abertos antes de começar: **2 terminais**, o **VS Code** na pasta do projeto, o
**navegador** e o **documento do Checkpoint 3**.

### Sugestão de divisão (ajustem como preferirem)

| Bloco | Tempo | Quem |
|-------|-------|------|
| 1. Contexto e configuração | 0:00–4:00 | Eduardo |
| 2. Planejamento e testes | 4:00–9:30 | Kayke |
| 3. Automação, inspeção e métricas | 9:30–16:30 | Eduardo e Matheus |
| 4. Conclusão e decisão | 16:30–20:00 | Matheus e Kayke |

---

## Bloco 1 · Contexto e configuração (≈ 4 min)

### 1.1 Apresentação do grupo (0:30)
- Cada integrante diz nome e RA (pode ser só a voz).
- **Tela:** capa da apresentação ou do documento.

### 1.2 Repositório e escolha do sistema (0:45)
- **Tela:** abrir https://github.com/jarvis2f/telegram-files
- Mostrar no topo: **licença MIT**, **≈ 2.400 stars**, **189 forks**, linguagem **Java**.
- Pontos a mencionar: backend Java 25 com Vert.x e TDLib (cliente oficial do Telegram),
  frontend Next.js/React, banco SQLite (ou PostgreSQL/MySQL), execução com Docker.

### 1.3 Arquitetura (0:45)
- **Tela:** o diagrama do grupo.
- Pontos: navegador → Next.js → API HTTP/WebSocket (Vert.x) → TDLib → servidores do
  Telegram; dados em SQLite; arquivos baixados no disco.

### 1.4 Sistema rodando (1:30)
**Terminal 1, backend:**
```bash
docker start tf-api-dev && docker logs -f tf-api-dev
```
- Esperar a linha **`Start success! version: 0.4.1`** e mostrar "API server started on 0.0.0.0:8080".
- `Ctrl+C` só para o log (o servidor continua rodando).

**Terminal 2, frontend:**
```bash
cd $P/web && PATH=$HOME/.local/node/bin:$PATH npm run dev
```
- Esperar **`Ready`** e abrir http://localhost:3000 no navegador.
- **Tela:** fazer o **login** de administrador. Se for o primeiro acesso, pegar o código:
  ```bash
  docker logs tf-api-dev 2>&1 | grep "bootstrap code" | tail -1
  ```
- Navegar rápido: Visão Geral → Arquivos → Automações.

### 1.5 Documentação de configuração (0:30)
- **Tela:** `README.md` (seção de instalação) e `.env.example`.
- Pontos: dificuldades reais que vocês tiveram (ex.: a TDLib do projeto é compilada para
  Alpine e não roda direto no Ubuntu, por isso o backend roda em Docker; precisa de `.env.test`
  com `TELEGRAM_API_ID` para os testes rodarem).

---

## Bloco 2 · Planejamento e testes (≈ 5 min 30)

### 2.1 Plano de testes e matriz de rastreabilidade (1:30)
- **Tela:** documento do Plano de Testes (escopo e critérios de aceitação).
- **Tela:** Matriz de Rastreabilidade. Destacar 2 ou 3 requisitos, por exemplo:
  RF-01 (conectar conta) → CT-01 e CT-02; RF-03 (download) → CT-05 e CT-08;
  R-05 (acesso sem autenticação) → CT-13.

### 2.2 Riscos e bug hunt (1:00)
- **Tela:** matriz Probabilidade × Impacto.
- **Tela:** lista de defeitos (TF-1 a TF-6, seção 5.3 do documento). Pontos de como foram achados:
  - **TF-1:** o Semgrep apontou que a legenda das mensagens era exibida como HTML (XSS).
  - **TF-3:** o SpotBugs apontou um `null` que vira `NullPointerException` ao remover arquivo.
  - **TF-2:** revisão do `docker-compose.yaml` encontrou senhas padrão do banco.

### 2.3 Caixa-preta: um teste que passa e um que falha (1:30)
- **Tela:** tabela dos casos de teste (seção 3 do documento: entrada, ação, esperado, obtido, status).
- **Teste que PASSA (ao vivo no navegador):** sair, tentar entrar com senha errada →
  aparece "Usuário ou senha inválidos." → entrar com a senha certa → abre o painel.
- **Teste que FALHA (mostrando o bug):** rodar o teste de regressão contra o **código original**:
  ```bash
  cd $P/relatorio-testes/video/build-antes/api && ./gradlew test --tests 'telegram.files.TelegramVerticleRemoveFileTest'
  ```
  Mostrar **`FAILED`** com **`NullPointerException`**. Depois, no código corrigido:
  ```bash
  cd $P/api && ./gradlew test --tests 'telegram.files.TelegramVerticleRemoveFileTest'
  ```
  Mostrar **`BUILD SUCCESSFUL`**.

### 2.4 Caixa-branca: método complexo + teste unitário (1:30)
- **Tela:** abrir lado a lado, no VS Code, a versão original e a refatorada do `isPrivateHost`:
  ```bash
  code --diff $P/relatorio-testes/video/build-antes/api/src/main/java/telegram/files/share/ShareConfiguration.java $P/api/src/main/java/telegram/files/share/ShareConfiguration.java
  ```
- Pontos: o método decide se um endereço é privado (proteção contra SSRF). Na versão original
  são vários `if` e uma cadeia de `||`/`&&`: **complexidade ciclomática 33** (Checkstyle e Lizard).
  Mostrem como contaram (decisões + 1).
- **Tela:** o teste `api/src/test/java/telegram/files/share/ShareConfigurationPrivateHostTest.java`:
  **46 casos** que cobrem cada faixa (10.x, 172.16–31, 192.168, IPv6, localhost…).

---

## Bloco 3 · Automação, inspeção e métricas (≈ 7 min)

### 3.1 Estrutura dos testes (0:30)
- **Tela:** no VS Code, expandir `api/src/test/java/telegram/files` (pastas `repository`,
  `security`, `share`) e `web/src` (arquivos `*.test.ts(x)`).

### 3.2 Rodar os testes (1:30)
**Backend** (≈ 1 min):
```bash
cd $P/api && ./gradlew --init-script ../relatorio-testes/inspecao/config/jacoco-html.init.gradle test jacocoTestReport
```
- Mostrar **`BUILD SUCCESSFUL`** e abrir o relatório verde:
  ```bash
  explorer.exe "$(wslpath -w $P/api/build/reports/tests/test/index.html)"
  ```
  Pontos: **273 testes, 0 falhas**, 1 ignorado de propósito.

**Frontend:**
```bash
cd $P/web && PATH=$HOME/.local/node/bin:$PATH npx vitest run
```
- Mostrar **51 passed**.

### 3.3 Cobertura JaCoCo (1:00)
```bash
explorer.exe "$(wslpath -w $P/api/build/reports/jacoco/test/html/index.html)"
```
- Pontos: **40,9% das linhas**, **30,2% dos desvios**, **73,2% das classes**; clicar num pacote
  bem coberto (ex.: `telegram.files.security`) e mostrar as linhas verdes e vermelhas.

### 3.4 Inspeção estática (2:00)
- **SonarLint:** painel **Problems** do VS Code com um arquivo aberto (ex.: `HttpVerticle.java`).
- **Checkstyle e SpotBugs** (mostrar rodando; leva ≈ 2 min, podem cortar a espera na edição):
  ```bash
  cd $P/api && ./gradlew --init-script ../relatorio-testes/inspecao/config/qa.init.gradle checkstyleMain spotbugsMain
  ```
  Abrir os relatórios de **antes**:
  ```bash
  explorer.exe "$(wslpath -w $P/relatorio-testes/inspecao/antes/spotbugs.html)"
  explorer.exe "$(wslpath -w $P/relatorio-testes/inspecao/antes/checkstyle.html)"
  ```
- **Semgrep:** mostrar o comando e o resultado (está no `relatorio-testes/inspecao/README.md`).
- Pontos: separar **crítico** de **cosmético**:
  - Crítico: XSS (TF-1), senhas padrão no compose (TF-2), NullPointerException (TF-3).
  - Cosmético: 369 números mágicos, 67 `if` sem chaves.
  - Falso positivo: cookies "sem HttpOnly" (o de sessão já é; o de CSRF precisa ser legível).

### 3.5 Jira: bug tracking e triagem (1:00)
- **Tela:** board do Jira com To Do / In Progress / Done.
- Pontos: TF-1 em **Highest** porque qualquer pessoa num canal monitorado executaria
  JavaScript no painel; TF-11 (Docker como root) foi para o **backlog** porque custa caro
  (migrar permissões dos volumes) e já tem mitigação (PUID/PGID).

### 3.6 Antes e depois (1:00)
- **Tela:** 3 a 5 ajustes com o diff no VS Code (aba **Source Control** ou `code --diff`):
  1. Remoção das senhas padrão (`docker-compose.yaml`).
  2. Quebra do método grande `getFiles` (complexidade 32 → 3, nova classe `FileQuery`).
  3. `isPrivateHost` virou tabela de faixas de IP (33 → 3).
  4. Legenda exibida como texto em vez de HTML (`web/src/components/file-extra.tsx`).
  5. 59 códigos HTTP viraram constantes (`HttpStatus.java`).
- **Tela:** tabela 8.4 do documento ou slide 10 da apresentação:
  Checkstyle 683 → 587, SpotBugs 136 → 125 (alta prioridade 13 → 5), complexidade máx. 33 → 29,
  aninhamento 4 → 3, senhas hardcoded 4 → 0, números mágicos 369 → 290.

---

## Bloco 4 · Conclusão e decisão (≈ 3 min 30)

### 4.1 Quality decision (1:00)
- **Tela:** tabela de critérios. Sugestão de critérios para o grupo avaliar:

| Critério | Resultado |
|----------|-----------|
| Testes funcionais passaram? | Sim, 15 de 15 |
| Testes automatizados passaram? | Sim, 273 + 51, 0 falhas |
| Cobertura de linhas > 60%? | **Não, 40,9%** |
| Vulnerabilidades críticas corrigidas? | Sim (XSS, senhas padrão) |
| Pendências de segurança abertas? | 1 média (TF-11, Docker como root) |

- A decisão é do grupo: expliquem se o sistema está pronto para release e com quais condições.

### 4.2 Plano de evolução e lições aprendidas (1:00)
- **Tela:** backlog priorizado (TF-11 a TF-14) e próximos passos: Docker sem root, Actions
  fixadas por SHA, aumentar cobertura de desvios (hoje 30%).
- Lições aprendidas: as de vocês (ex.: teste funcional 100% não garante ausência de falhas de segurança).

### 4.3 Evidências e encerramento (1:30)
- **Tela:** links e prints dos posts no LinkedIn.
- **Tela:** cronograma do documento com todas as atividades concluídas.
- Agradecimentos de cada integrante e fim da gravação.

---

### Se algo der errado durante a gravação

| Problema | Solução |
|----------|---------|
| `docker: command not found` | Abrir o Docker Desktop e esperar ficar verde |
| `docker start` diz que o contêiner não existe | Recriar (de dentro de `$P`): `docker run -d --name tf-api-dev -p 127.0.0.1:8080:8080 --env-file .env.local -v "$PWD/api/build/libs/telegram-files.jar:/app/api.jar:ro" -v "$PWD/tdlib/linux_amd64:/app/tdlib:ro" -v "$PWD/app/data:/app/data" eclipse-temurin:25-jre-alpine-3.24 sh -c "apk add --no-cache -q libstdc++ gcompat libc6-compat openssl3 && exec java -Djava.library.path=/app/tdlib -jar /app/api.jar"` |
| Backend não tem as correções novas | `cd $P/api && ./gradlew shadowJar && docker restart tf-api-dev` |
| Porta 3000 ocupada | `pkill -f "next dev"` e rodar `npm run dev` de novo |
| Testes falham com `TELEGRAM_API_ID is not set` | Falta o arquivo `$P/.env.test` |
| `build-antes` sumiu | `$P/relatorio-testes/video/preparar-antes.sh` |
