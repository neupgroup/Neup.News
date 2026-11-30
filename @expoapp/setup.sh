#!/usr/bin/env bash
set -euo pipefail
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NEUP_DIR="$PROJECT_ROOT/@neup"
TEMP_ROOT="$(mktemp -d "${TMPDIR:-/tmp}/neupnews.XXXXXX")"
trap 'rm -rf "$TEMP_ROOT"' EXIT

clone_neup_repo() {
  local repository="$1" target_name="$2" required_file="$3"
  local target_dir="$NEUP_DIR/$target_name" clone_dir="$TEMP_ROOT/$target_name"
  if [ -f "$target_dir/$required_file" ]; then
    echo "Using existing $repository at $target_dir"
    return
  fi
  git clone --depth 1 "https://github.com/neupgroup/$repository.git" "$clone_dir"
  mkdir -p "$target_dir"
  find "$clone_dir" -mindepth 1 -maxdepth 1 ! -name .git -exec cp -Rn {} "$target_dir"/ \;
}

mkdir -p "$NEUP_DIR"
clone_neup_repo expo.core core infrastructure/api.ts
clone_neup_repo expo.components components ui/text.tsx
clone_neup_repo expo.logica logica index.ts
clone_neup_repo expo.auth auth setup.sh
bash "$NEUP_DIR/auth/setup.sh"
