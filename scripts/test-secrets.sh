#!/usr/bin/env bash
# Synthetic data in a disposable repository. No commits and no remote.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
fixture=$(mktemp -d)
trap 'rm -rf -- "$fixture"' EXIT
cp .gitignore .gitleaks.toml "$fixture/"
mkdir "$fixture/scripts"
cp scripts/secrets.sh "$fixture/scripts/"
unset GIT_DIR GIT_INDEX_FILE GIT_WORK_TREE GIT_OBJECT_DIRECTORY
cd "$fixture"
git init -q
reject() {
  local log
  if log=$(bash scripts/secrets.sh "$@" 2>&1); then
    echo "Expected $1 to be blocked" >&2
    exit 1
  fi
  if [[ "$log" == *"$canary"* ]]; then
    echo 'Scanner printed the test credential' >&2
    exit 1
  fi
  [[ "$log" == *'Secret scan failed'* || "$log" == *'Ignored files in the Git index'* ]]
}

for file in .env apps/web/.env.local .dev.vars.preview cert.pem .wrangler/state/db \
  .claude/settings.local.json .npmrc .aws/credentials canvas-2000-01-01.json \
  apps/web/public/exports/article.json network.har .gitleaksignore; do
  git check-ignore -q "$file" || { echo "Missing ignore pattern for $file" >&2; exit 1; }
done
for file in .github/workflows/gitleaks.yml .gitleaks.toml scripts/secrets.sh; do
  if git check-ignore -q "$file"; then echo "Ignored guard: $file" >&2; exit 1; fi
done
printf 'safe\n' > sample.txt
git add sample.txt
bash scripts/secrets.sh staged

canary=$(printf 'sk-%032d' 1)
printf '%s\n' "$canary" > sample.txt
git add sample.txt
printf 'safe\n' > sample.txt
reject staged
git add sample.txt
printf 'test(security): %s\n' "$canary" > message
reject message message
reject worktree
printf 'test(security): clean\n' > message
bash scripts/secrets.sh message message

printf '{"%s":false,"brief":"private"}\n' dataFirst > renamed.json
git add renamed.json
reject staged
printf '{}\n' > renamed.json
git add renamed.json
bash scripts/secrets.sh staged
printf 'harmless\n' > .env.local
git add -f .env.local
reject staged
echo 'Secret guard tests passed.'
