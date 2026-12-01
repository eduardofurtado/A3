#!/usr/bin/env bash
# Extrai o código ORIGINAL (branch main, antes das correções) para
# relatorio-testes/video/build-antes, sem alterar o repositório,
# e copia o teste de regressão para mostrar o bug falhando ao vivo.
set -euo pipefail

ROOT="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
DEST="$ROOT/relatorio-testes/video/build-antes"

if [ -e "$DEST" ]; then
  echo "Já existe: $DEST (apague a pasta para recriar)."
  exit 0
fi

mkdir -p "$DEST"
git -C "$ROOT" archive main api VERSION | tar -x -C "$DEST"
cp "$ROOT/.env.test" "$DEST/"
cp "$ROOT/api/src/test/java/telegram/files/TelegramVerticleRemoveFileTest.java" \
   "$DEST/api/src/test/java/telegram/files/"
chmod +x "$DEST/api/gradlew"

echo "Pronto. Código original em: $DEST"
echo "Para ver o teste falhar:"
echo "  cd $DEST/api && ./gradlew test --tests 'telegram.files.TelegramVerticleRemoveFileTest'"
