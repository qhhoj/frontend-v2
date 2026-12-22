#!/usr/bin/env bash
# lint-changed.sh <base sha> [--fix]: ESLint and Prettier on the files that changed since <base>.
# A change to a config, the lockfile or a script lints everything, and so does an unknown base.
# LINT_SHARD=<i>/<n> lints every n-th file, so n runners together cover all of them. Shard 1 also runs Prettier.
set -euo pipefail
cd "$(dirname "$0")/.."
base="${1:-}"
fix="${2:-}"
shard="${LINT_SHARD:-1/1}"
shard_index="${shard%/*}"
shard_total="${shard#*/}"
# Prints the lines of stdin that belong to this shard.
pick_shard() { awk -v i="$shard_index" -v n="$shard_total" '(NR - 1) % n == i - 1'; }
full='^(eslint[.]config[.]|[.]prettier|package(-lock)?[.]json$|tsconfig|vite[.]config|vitest|env[.]d[.]ts$|scripts/)'

if [ -z "$base" ] || [[ $base =~ ^0+$ ]] || ! git cat-file -e "$base^{commit}" 2>/dev/null; then
  changed_all=full
else
  mapfile -t files < <( { git diff --name-only --diff-filter=ACMR "$base" HEAD; git diff --name-only --diff-filter=ACMR HEAD; } | sort -u)
  changed_all=""
  if printf '%s\n' "${files[@]}" | grep -qE "$full"; then changed_all=full; fi
fi

if [ "$changed_all" = full ]; then
  echo "linting everything (shard $shard)"
  if [ "$fix" = --fix ]; then npx eslint . --fix && npx prettier --write .; exit 0; fi
  mapfile -t all_code < <(git ls-files -- '*.js' '*.mjs' '*.cjs' '*.ts' '*.vue' | pick_shard)
  status=0
  [ "$shard_index" = 1 ] && { npx prettier --check . || status=1; }
  [ "${#all_code[@]}" -gt 0 ] && { npx eslint --no-warn-ignored "${all_code[@]}" || status=1; }
  exit "$status"
fi

mapfile -t existing < <(for file in "${files[@]}"; do [ -f "$file" ] && echo "$file"; done)
mapfile -t code < <(printf '%s\n' "${existing[@]}" | grep -E '[.](js|mjs|cjs|ts|vue)$' | pick_shard || true)
echo "changed: ${#existing[@]} files, ${#code[@]} for ESLint"
status=0
if [ "$fix" = --fix ]; then
  [ "${#existing[@]}" -gt 0 ] && npx prettier --write --ignore-unknown --no-error-on-unmatched-pattern "${existing[@]}"
  [ "${#code[@]}" -gt 0 ] && { npx eslint --fix --no-warn-ignored "${code[@]}" || status=1; }
else
  [ "$shard_index" = 1 ] && [ "${#existing[@]}" -gt 0 ] && { npx prettier --check --ignore-unknown --no-error-on-unmatched-pattern "${existing[@]}" || status=1; }
  [ "${#code[@]}" -gt 0 ] && { npx eslint --no-warn-ignored "${code[@]}" || status=1; }
fi
exit "$status"
