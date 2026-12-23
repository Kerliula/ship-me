#!/usr/bin/env bash
# Install the ship-me skills into Claude Code.
#
#   ./install.sh              symlink into ~/.claude/skills (updates with git pull)
#   ./install.sh --copy       copy instead of symlink
#   ./install.sh --project .  install into <path>/.claude/skills for one project
#   ./install.sh --force      replace skills that have the same name; the old ones
#                             move to skills-backup/ next to the skills folder
#
# Run it again after a git pull to add new skills and remove old links.
set -euo pipefail

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)/skills"
DEST="$HOME/.claude/skills"
MODE="symlink"
FORCE=0
USED=""
for arg in "$@"; do USED="$USED $(printf '%q' "$arg")"; done

while [ $# -gt 0 ]; do
  case "$1" in
    --copy)    MODE="copy"; shift ;;
    --force)   FORCE=1; shift ;;
    --project)
      [ $# -ge 2 ] || { echo "--project needs a path" >&2; exit 1; }
      DEST="$(cd "$2" && pwd)/.claude/skills"; shift 2 ;;
    -h|--help) sed -n '2,/^set /p' "$0" | sed -e '/^set /d' -e 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "unknown option: $1" >&2; exit 1 ;;
  esac
done

mkdir -p "$DEST"

# Remove links to skills that this repo no longer has.
for target in "$DEST"/*; do
  if [ -L "$target" ] && [ ! -e "$target" ]; then
    case "$(readlink "$target")" in
      "$SRC"/*) rm "$target"; printf 'removed  %s (no longer part of ship-me)\n' "$(basename "$target")" ;;
    esac
  fi
done

conflicts=""

for skill in "$SRC"/*/; do
  skill="${skill%/}"
  name="$(basename "$skill")"
  target="$DEST/$name"

  if [ -e "$target" ] || [ -L "$target" ]; then
    if [ "$(cd "$target" 2>/dev/null && pwd -P)" = "$skill" ] || diff -rq "$skill" "$target" >/dev/null 2>&1; then
      printf 'ok       %s\n' "$name"
      continue
    fi
    if [ "$FORCE" -eq 0 ]; then
      printf 'CONFLICT %s\n' "$name"
      conflicts="$conflicts $name"
      continue
    fi
    # Not inside $DEST: Claude Code would load the backup as a skill.
    backup="$(dirname "$DEST")/skills-backup/$name-$(date +%Y%m%d-%H%M%S)"
    mkdir -p "$(dirname "$backup")"
    mv "$target" "$backup"
    printf 'backup   %s -> %s\n' "$name" "$backup"
  fi

  if [ "$MODE" = "copy" ]; then
    cp -R "$skill" "$target"
  else
    ln -s "$skill" "$target"
  fi
  printf '%-8s %s\n' "$MODE" "$name"
done

echo
if [ -n "$conflicts" ]; then
  {
    echo "Not finished. $DEST already has a different version of:$conflicts"
    echo "Claude Code will use that version, so the pipeline will not work."
    echo "To replace it (the old one moves to $(dirname "$DEST")/skills-backup/):"
    echo "  ./install.sh$USED --force"
  } >&2
  exit 1
fi
echo "Done. Restart Claude Code, then try:  /grill-me <the thing you're stuck on>"
