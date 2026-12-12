#!/usr/bin/env bash
# Fetches the content into content/: the landing pages (pages/) and the site-wide files (site/:
# the homepage, FAQ, menu and footers).
#
# They are not in this repository: they live in conduit-ucpi/site-content, which people
# outside engineering can edit (CONTENT_REPO_PLAN.md). content/ is a checkout of it and is
# git-ignored here. The release's static build does its own checkout (.github/workflows/build.yml).
#
#   npm run content          fetch them, or bring an existing checkout up to date
#
# With CONTENT_DIR set the app reads that checkout instead, and this leaves it alone.
set -euo pipefail
cd "$(dirname "$0")/.."

REPO="${CONTENT_REPO:-https://github.com/conduit-ucpi/site-content.git}"

if [ -n "${CONTENT_DIR:-}" ]; then
  [ -d "$CONTENT_DIR/pages" ] || { echo "CONTENT_DIR is $CONTENT_DIR, which has no pages/ folder." >&2; exit 1; }
  echo "Using the content checkout at $CONTENT_DIR (CONTENT_DIR); nothing fetched."
  exit 0
fi

if [ -d content/.git ]; then
  # Never over somebody's edits: a fast-forward only, and a refusal says so.
  git -C content pull --ff-only --quiet || {
    echo "content/ could not be brought up to date (local changes, or a branch that has moved apart). It is left as it is." >&2
    exit 1
  }
elif [ -e content ]; then
  echo "content/ exists but is not a checkout of the content repository. Move it away and run this again." >&2
  exit 1
else
  git clone --quiet "$REPO" content
fi

echo "Landing pages: $(find content/pages -name '*.json' | wc -l | tr -d ' ') files at $(git -C content rev-parse --short HEAD) ($(git -C content log -1 --format=%cd --date=short))"
