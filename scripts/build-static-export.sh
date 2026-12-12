#!/usr/bin/env bash
# Builds the static site (out/) that Cloudflare Pages serves at stabledrop.me.
#
# Run by the cherry release in .github/workflows/build.yml, which stores the result as an image
# the Cloudflare release publishes. The Cloudflare release never builds.
#
# Reads the NEXT_PUBLIC_* values from the environment the calling step passes. Only
# NEXT_PUBLIC_* values belong here: the output is world-readable static files.
set -euo pipefail

mkdir -p public/.well-known

# ⚠️ FAILS THE BUILD. Publishing without the MCP server card is invisible from outside: a
#    crawler finds nothing and moves on. Taken from the RUNNING ap2service, so the card
#    describes what is actually deployed.
curl -sf --max-time 30 https://api.stabledrop.me/.well-known/mcp.json -o public/.well-known/mcp.json
python3 -c "import json;d=json.load(open('public/.well-known/mcp.json'));print('card:',d['name'],d['version'])"

# Stamp this bundle with its own version; the API reports its own via /api/config.
# A content publish (.github/workflows/content-publish.yml) rebuilds a released commit and hands
# in the tag that release was stamped with, so the client still names the release it belongs to.
export NEXT_PUBLIC_GIT_TAG="${NEXT_PUBLIC_GIT_TAG:-$(git describe --tags --abbrev=0 2>/dev/null || echo '')}"
export NEXT_PUBLIC_GIT_SHA="$(git rev-parse --short HEAD)"
echo "Building client version: ${NEXT_PUBLIC_GIT_TAG:-<no tag>} ${NEXT_PUBLIC_GIT_SHA}"

if [ -z "${NEXT_PUBLIC_API_BASE_URL:-}" ]; then
  echo "NEXT_PUBLIC_API_BASE_URL is not set: the site would call /api/* on Pages and every call would 404." >&2
  exit 1
fi
# Verification must read the chain through an endpoint the API cannot choose.
if [ -z "${NEXT_PUBLIC_RPC_URL:-}" ]; then
  echo "NEXT_PUBLIC_RPC_URL is not set (RPC_URL on this environment)." >&2
  exit 1
fi
# The escrow trust anchor: without it every escrow verification fails closed.
if [ -z "${NEXT_PUBLIC_ESCROW_IMPLEMENTATION_ADDRESS:-}" ]; then
  echo "NEXT_PUBLIC_ESCROW_IMPLEMENTATION_ADDRESS is not set (ESCROW_IMPLEMENTATION_ADDRESS on this environment)." >&2
  exit 1
fi
# The factory a genuine escrow must have been created by: without it the same, fail closed.
if [ -z "${NEXT_PUBLIC_ESCROW_FACTORY_ADDRESS:-}" ]; then
  echo "NEXT_PUBLIC_ESCROW_FACTORY_ADDRESS is not set (CONTRACT_FACTORY_ADDRESS on this environment)." >&2
  exit 1
fi

export STATIC_EXPORT=true

# The cherry release runs this straight after its server build, which has just installed exactly
# these packages in this workspace (scripts/build-server-bundle.sh, `npm ci`). Installing them again
# costs a minute and changes nothing. A fresh checkout — the Cloudflare release, or a cherry run
# whose server image already existed — has no node_modules and installs as usual.
if [ -f node_modules/.package-lock.json ]; then
  echo "Packages already installed by this job's server build; not reinstalling."
else
  npm ci --legacy-peer-deps
fi
npm run build:static

# Client-side routing fallback: Pages serves 404.html for any path it has no file for, so the
# app shell there lets the router resolve dynamic routes such as /projects/<groupId>.
cp out/index.html out/404.html

# What this site was built from, published with it at /version.json. The content lane reads the
# live one to learn which app commit and which content commit are on stabledrop.me.
content_dir="${CONTENT_DIR:-content}"
if [ -e "$content_dir/.git" ]; then
  content_sha="$(git -C "$content_dir" rev-parse HEAD)"
  # The pages themselves, apart from the rest of that repository: a change to its README is a new
  # commit with the same pages, and is not something to publish.
  pages_tree="$(git -C "$content_dir" rev-parse HEAD:pages)"
  # The site-wide files likewise (site/: the homepage, FAQ, menu and footers). The content lane
  # publishes when either folder on the site is not the one on the content repository's main.
  site_tree="$(git -C "$content_dir" rev-parse HEAD:site)"
else
  content_sha="unknown"
  pages_tree="unknown"
  site_tree="unknown"
fi
printf '{"app":"%s","tag":"%s","content":"%s","pages":"%s","site":"%s"}\n' "$(git rev-parse HEAD)" "$NEXT_PUBLIC_GIT_TAG" "$content_sha" "$pages_tree" "$site_tree" > out/version.json
cat out/version.json

# The settings this build was given, stored beside the site (scripts/static-site-image.sh) and
# NOT published as a file. A content publish rebuilds this commit with exactly these, so it needs
# no access to the release environment. Every value is already in the bundle: NEXT_PUBLIC_* only.
env | grep '^NEXT_PUBLIC_' | sort > static-build.env
