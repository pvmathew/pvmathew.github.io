#!/usr/bin/env bash
# Copy pstack's Claude Code build from cursor/plugins into this repo's .claude/.
# Usage: .claude/pstack/update.sh [git ref, default main]
# Re-run it to update, then review the diff. Do not edit the copied files by hand.
set -euo pipefail

ref="${1:-main}"
claude="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
here="$claude/pstack"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

git -C "$tmp" init -q
git -C "$tmp" fetch -q --depth 1 https://github.com/cursor/plugins "$ref"
git -C "$tmp" checkout -q FETCH_HEAD
src="$tmp/harness/pstack/claude-code"
[ -f "$src/skills/poteto-mode/SKILL.md" ] || { echo "pstack not found at $ref" >&2; exit 1; }

# pstack's own test fixtures (over 4 MB) aren't needed to use it.
rm -rf "$src/skills/statechart/scripts/test"

# Repo skills and agents have no "pstack:" prefix, unlike the plugin install.
sed -i.bak -e 's#/pstack:<name>#/<name>#g' -e 's#pstack:poteto-agent#poteto-agent#g' -e 's#pstack:comment-sicko#comment-sicko#g' \
  "$src/docs/harness/claude-code.md"
rm "$src/docs/harness/claude-code.md.bak"

new="$tmp/files.txt"
(cd "$src" && find skills agents docs README.md -type f | LC_ALL=C sort) > "$new"

# Remove what the last run copied, so files dropped upstream go away too.
if [ -f "$here/files.txt" ]; then
  while IFS= read -r file; do rm -f "$claude/$file"; done < "$here/files.txt"
fi
while IFS= read -r file; do
  if [ -e "$claude/$file" ]; then echo "refusing to overwrite .claude/$file" >&2; exit 1; fi
  mkdir -p "$(dirname "$claude/$file")"
  cp -p "$src/$file" "$claude/$file"
done < "$new"

cp "$new" "$here/files.txt"
cp "$src/LICENSE" "$here/LICENSE"
version="$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' "$src/.claude-plugin/plugin.json" | head -1)"
printf 'pstack %s\nhttps://github.com/cursor/plugins/commit/%s\n' \
  "$version" "$(git -C "$tmp" rev-parse HEAD)" > "$here/VERSION"
cat "$here/VERSION"
