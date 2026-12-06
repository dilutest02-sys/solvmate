#!/usr/bin/env bash

set -euo pipefail

if [[ $# -ne 1 || ! $1 =~ ^[1-9][0-9]*$ ]]; then
  printf 'Usage: %s <positive-iterations>\n' "$0" >&2
  exit 2
fi

iterations=$1
script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
repo_root="$(cd -- "$script_dir/.." && pwd)"
cd "$repo_root"

for ((i = 1; i <= iterations; i++)); do
  printf 'Starting Ralph iteration %s of %s.\n' "$i" "$iterations"

  result=$(codex exec "Read PRD.md and progress.txt. Find the highest-priority incomplete task and implement only that single task. Run the relevant tests and type checks, update PRD.md and append your implementation notes to progress.txt, then commit the changes. If the PRD is complete, output <promise>COMPLETE</promise>. Keep all work within the repository's instructions and existing Codex sandbox settings.")
  printf '%s\n' "$result"

  if [[ $result == *'<promise>COMPLETE</promise>'* ]]; then
    printf 'PRD complete after %s iteration(s).\n' "$i"
    exit 0
  fi
done
