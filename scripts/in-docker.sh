#!/usr/bin/env bash
set -euo pipefail

VERSION="$(node -p "require('@playwright/test/package.json').version")"
IMAGE="mcr.microsoft.com/playwright:v${VERSION}-noble"

# Limite de memória: se estourar, só o container morre (não o VS Code/Chrome).
# Ajuste com DOCKER_MEMORY=4g, por exemplo.
MEM="${DOCKER_MEMORY:-3g}"

docker run --rm --ipc=host \
  --memory="$MEM" --memory-swap="$MEM" \
  --user "$(id -u):$(id -g)" \
  -e HOME=/tmp \
  -e CI -e BASE_URL -e PW_WORKERS \
  -v "$PWD":/work -w /work \
  "$IMAGE" "$@"
