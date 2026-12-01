# Inspeção estática: como reproduzir

Os resultados de antes e depois das correções estão em `antes/` e `depois/`:
- `checkstyle.xml`/`.html`: Checkstyle 14.4.0
- `spotbugs.xml`/`.html`: SpotBugs 4.10.5
- `semgrep.json`: Semgrep 1.186.0
- `metricas.xml`: complexidade e aninhamento por método
- `lizard.csv`: Lizard 1.26.1

## Checkstyle + SpotBugs (sem alterar o build.gradle)

```bash
cd api
./gradlew --init-script ../relatorio-testes/inspecao/config/qa.init.gradle checkstyleMain spotbugsMain
# Relatórios: build/reports/checkstyle/main.html e build/reports/spotbugs/main.html
```

Métricas exatas por método (complexidade ciclomática e aninhamento):

```bash
./gradlew --init-script ../relatorio-testes/inspecao/config/qa.init.gradle \
  -PcsConfig=../relatorio-testes/inspecao/config/metrics.xml checkstyleMain --rerun-tasks
```

## Semgrep (via Docker)

```bash
docker run --rm -v "$PWD:/src" -w /src semgrep/semgrep semgrep scan \
  --config p/default --config p/secrets --metrics=off \
  --exclude api/src/main/java/org/drinkless \
  api/src web/src Dockerfile docker-compose.yaml .github
```

## Jira

`../jira-tickets.csv` importa os 18 tickets da triagem
(Jira → Configurações do sistema → Importação externa → CSV).
