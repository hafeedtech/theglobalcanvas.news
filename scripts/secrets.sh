#!/usr/bin/env bash
# Scan only repository content. Never print a finding, snippet or report in CI.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
if ! command -v gitleaks >/dev/null 2>&1; then
  echo 'Missing Gitleaks. Install v8.30.1 as described in SECURITY.md.' >&2
  exit 1
fi
scan() {
  local mode="$1"
  shift
  gitleaks "$mode" --config .gitleaks.toml --ignore-gitleaks-allow \
    --gitleaks-ignore-path /dev/null --redact=100 --no-banner --no-color "$@" || {
    echo 'Secret scan failed. Inspect the changes privately and see SECURITY.md.' >&2
    return 1
  }
}
check_index() {
  # .gitignore does not normally stop a force-add or a previously tracked file.
  local ignored
  ignored=$(git ls-files --cached --ignored --exclude-from=.gitignore)
  if [[ -n "$ignored" ]]; then
    echo 'Ignored files in the Git index. Inspect git ls-files -ci --exclude-from=.gitignore locally.' >&2
    return 1
  fi
}
history() {
  local rev="$1"
  scan git --log-opts="$rev --full-history --diff-merges=first-parent" .
  # Patch scanning alone does not cover commit messages or annotated tags.
  git log "$rev" --format=%B | scan stdin
  git for-each-ref --format='%(refname)%0a%(contents)' refs/tags | scan stdin
}
case "${1:-}" in
  staged)
    check_index
    scan git --pre-commit --staged .
    ;;
  message)
    scan stdin < "$2"
    ;;
  push)
    # Scan each outgoing tip, including detached commits, even for new refs.
    while read -r _ tip remote_ref _; do
      [[ "$tip" =~ ^0+$ ]] && continue
      [[ "$tip" =~ ^[0-9a-f]{40,64}$ ]] || exit 1
      printf '%s\n' "$remote_ref" | scan stdin
      history "$tip"
    done
    ;;
  history)
    check_index
    history --all
    ;;
  worktree)
    check_index
    git ls-files --cached --others --exclude-standard -z |
      while IFS= read -r -d '' file; do
        [[ -f "$file" && ! -L "$file" ]] || continue
        scan dir --log-level warn "./$file"
      done
    ;;
  *)
    echo 'Usage: bash scripts/secrets.sh {staged|message FILE|push|history|worktree}' >&2
    exit 2
    ;;
esac
