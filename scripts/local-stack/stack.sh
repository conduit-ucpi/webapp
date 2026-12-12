#!/usr/bin/env bash
# Runs the production layout on this machine: the static site, Caddy and the server image, each in
# its own container, built the way a cherry release builds them. See docker-compose.yml for what
# each container stands in for.
#
# Either half can be swapped for `npm run dev` on this machine, to edit it with hot reload while
# the other half stays the real thing:
#
#   npm run local            asks which half you want in containers, and does the rest
#
#   npm run local:up         everything in containers              site :8080   API :8081
#   npm run local:up:api     Caddy + the server image, then the pages on this machine
#                            (npm run dev:local-api)               site :3000   API :8081
#   npm run local:up:site    the static site + Caddy, with Caddy passing the API on to
#                            `npm run dev` on this machine         site :8080   API :8081 -> :3000
#   npm run local:down       stop whichever is running
#
# Whatever half is on this machine, this script starts it and stays in the foreground with it:
# Ctrl-C stops that half and leaves the containers up. A dev server of this checkout that is
# already on :3000 is reused where it will do (it is the API) and replaced where it will not
# (the pages, which need the stack's API address baked in at start).
#
# ⚠️ A half run by `npm run dev` is a dev build. It shows your change working behind production's
#    Caddy rules; it does not show that half will work once released. `npm run local:up` does.
#
# Settings are webapp/.env.local. Nothing here reads, prints or copies them anywhere but into the
# build and the running container; they are never written into an image.
#
# Needs: Docker running, the caddy repo checked out beside this one, node_modules installed.
# The guide for people is docs/LOCAL_STACK.md: keep it in step with this file.
set -euo pipefail

cd "$(dirname "$0")/../.."

STATIC_URL=http://localhost:8080
API_URL=http://localhost:8081
DEV_URL=http://localhost:3000
STACK=.local-stack
CADDY_REPO=../caddy
# How a container reaches a port on this machine (Docker Desktop and Colima both provide it).
HOST_FROM_CONTAINER=host.docker.internal

die() { echo "local-stack: $*" >&2; exit 1; }
step() { printf '\n=== %s ===\n' "$*"; }

DEV_PORT=3000
DEV_LOG="$STACK/dev.log"
DEV_OURS="$STACK/dev.started-by-stack"

# The process listening on the dev server's port, if any.
# (`|| true`: lsof fails when nothing is listening, and under `set -e` that would end the script.)
dev_listener() { lsof -nP -tiTCP:$DEV_PORT -sTCP:LISTEN 2>/dev/null | head -1 || true; }

# Is that listener a dev server of THIS checkout? Anything else on the port is not ours to touch.
dev_is_this_checkout() {
  local pid cwd
  pid=$(dev_listener) || return 1
  [ -n "$pid" ] || return 1
  cwd=$(lsof -a -p "$pid" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p')
  [ "$cwd" = "$PWD" ] && ps -o command= -p "$pid" | grep -q 'next'
}

# Stops the dev server on the port: the listener and the `next dev` / `npm` that started it.
stop_dev_server() {
  local pid parent chain=""
  pid=$(dev_listener)
  [ -n "$pid" ] || { rm -f "$DEV_OURS"; return 0; }
  while [ -n "$pid" ] && [ "$pid" -gt 1 ]; do
    chain="$chain $pid"
    parent=$(ps -o ppid= -p "$pid" | tr -d ' ')
    ps -o command= -p "$parent" 2>/dev/null | grep -qE 'next dev|npm (run|exec)' || break
    pid=$parent
  done
  # shellcheck disable=SC2086
  kill $chain 2>/dev/null || true
  for _ in $(seq 1 20); do [ -z "$(dev_listener)" ] && break; sleep 0.5; done
  [ -z "$(dev_listener)" ] || die "could not stop the dev server on :$DEV_PORT."
  rm -f "$DEV_OURS"
}

# Makes sure a dev server of this checkout is answering, starting one in the background if not.
ensure_dev_api() {
  if [ -n "$(dev_listener)" ]; then
    dev_is_this_checkout || die "something that is not this checkout's dev server is on :$DEV_PORT. Stop it first."
    echo "Using the dev server already running at $DEV_URL as the API."
    return
  fi
  step "Starting the API on this machine (npm run dev)"
  nohup npm run dev >"$DEV_LOG" 2>&1 &
  touch "$DEV_OURS"
  for attempt in $(seq 1 60); do
    curl -sf --max-time 5 "$DEV_URL/api/config" >/dev/null && break
    [ "$attempt" = 60 ] && { tail -30 "$DEV_LOG"; die "npm run dev did not answer at $DEV_URL/api/config."; }
    sleep 2
  done
  echo "API answering at $DEV_URL (log: $DEV_LOG)"
}

# "Where should X run?": c for a container, l for this machine. Enter takes the container.
where() {
  local answer
  while true; do
    read -r -p "$1  [c] in a container  [l] on this machine (npm run dev)  (c): " answer || exit 1
    case "${answer:-c}" in
      c | C) echo container; return ;;
      l | L) echo local; return ;;
    esac
    echo "  c or l, please." >&2
  done
}

command="${1:-ask}"
mode="${2:-all}"

if [ "$command" = ask ]; then
  [ -t 0 ] || die "nobody to ask (not a terminal). Use npm run local:up, local:up:api or local:up:site."
  cat <<'ASK'
The local stack: production's layout on this machine (docs/LOCAL_STACK.md).
A half in a container is the release build. A half on this machine is `npm run dev`:
hot reload, but not proof that half works once released.

ASK
  pages=$(where "The pages (the site)")
  api=$(where "The API (pages/api/*)  ")
  echo
  case "$pages $api" in
    "container container") command=up mode=all ;;
    "local container") command=up mode=api ;;
    "container local") command=up mode=site ;;
    "local local")
      mkdir -p "$STACK"
      if dev_is_this_checkout; then
        echo "Both on this machine is plain \`npm run dev\`, and it is already running at $DEV_URL."
        exit 0
      fi
      [ -z "$(dev_listener)" ] || die "something that is not this checkout's dev server is on :$DEV_PORT. Stop it first."
      echo "Both on this machine needs no containers. Running: npm run dev"
      exec npm run dev
      ;;
  esac
  echo "Running: npm run local:up${mode:+:$mode}" | sed 's/:all$//'
fi

case "$command $mode" in
  "up all" | "up api" | "up site" | "down all") ;;
  *) die "usage: $0 [up [api|site] | down]   (no argument: asks)" ;;
esac

docker info >/dev/null 2>&1 || die "Docker is not running."
[ -f "$CADDY_REPO/Dockerfile" ] || die "$CADDY_REPO is missing: check the caddy repo out beside this one."

# The same Caddy the box runs.
CADDY_IMAGE=$(awk '$1 == "FROM" { print $2; exit }' "$CADDY_REPO/Dockerfile")
[ -n "$CADDY_IMAGE" ] || die "could not read the Caddy image from $CADDY_REPO/Dockerfile."
export CADDY_IMAGE

if [ "$command" = down ]; then
  docker compose down
  # A dev server this script started goes with the stack; one you started yourself is yours.
  if [ -f "$DEV_OURS" ]; then
    echo "Stopping the dev server this stack started."
    stop_dev_server
  fi
  exit 0
fi

[ -f .env.local ] || die ".env.local is missing: the stack runs on the dev server's settings."
[ -f "$CADDY_REPO/Caddyfile" ] || die "$CADDY_REPO/Caddyfile is missing."
[ -d node_modules ] || die "node_modules is missing: run npm ci --legacy-peer-deps first."
mkdir -p "$STACK" out

# Built in a container, from a copy of the source, for two reasons: the bundle carries native
# modules, so one built on macOS would not run in the image; and `npm ci` would replace this
# checkout's node_modules under a running dev server. The copy is what git would commit plus
# anything new and not ignored, so node_modules, .next, out and .env.local stay out of it.
# .env.local is mounted for the build to read and removed from the result. .git is mounted
# read-only because the build reads the terms' version from the history (next.config.js).
# CONTENT_PAGES=off, as a cherry release sets it: the server image carries no landing pages.
build_server_image() {
  step "Server bundle (built on Linux, as the release builds it)"
  # The site-wide files (content/site: homepage, FAQ, menu, footers) are in every build. content/
  # is git-ignored, so the copy below does not carry it: the folder is mounted where the build
  # looks for it instead, read-only.
  scripts/fetch-content.sh || { [ -d "${CONTENT_DIR:-content}/site" ] && echo "Building with the content as it is on this machine."; } || die "no content to build with (npm run content)"
  local site_content
  site_content="$(cd "${CONTENT_DIR:-content}/site" && pwd)"
  rm -rf "$STACK/server"
  mkdir -p "$STACK/server"
  git ls-files -co --exclude-standard -z \
    | perl -0 -ne 'chomp; print "$_\0" if -e $_' \
    | tar --null -T - -cf - \
    | docker run --rm -i \
        -v "$PWD/.env.local:/env/.env.local:ro" \
        -v "$PWD/.git:/work/.git:ro" \
        -v "$site_content:/work/content/site:ro" \
        -v "$PWD/$STACK/server:/out" \
        -v stabledrop-local-npm-cache:/root/.npm \
        -e NEXT_PUBLIC_API_BASE_URL= \
        -e NEXT_PUBLIC_APP_URL="$STATIC_URL" \
        -e CONTENT_PAGES=off \
        -e NEXT_TELEMETRY_DISABLED=1 \
        node:26 bash -euo pipefail -c '
          cd /work && tar -xf -
          git config --global --add safe.directory /work
          cp /env/.env.local .env.local
          scripts/build-server-bundle.sh
          rm -f .next/standalone/.env*
          mkdir -p /out/.next && cp -a .next/standalone /out/.next/standalone
        '

  step "Server image (the real Dockerfile)"
  docker build --quiet --file Dockerfile --tag stabledrop-local/webapp-api "$STACK/server"
}

# $1: where Caddy sends /api/*: the server container, or `npm run dev` on this machine.
start_caddy() {
  step "Caddy (the production Caddyfile's API block, passing /api on to $1)"
  python3 scripts/local-stack/api-caddyfile.py "$CADDY_REPO/Caddyfile" "$STACK/Caddyfile.api" "$1"
  docker compose up --detach --force-recreate caddy
  for attempt in $(seq 1 60); do
    curl -sf --max-time 5 "$API_URL/api/config" >/dev/null && break
    [ "$attempt" = 60 ] && { docker compose logs --tail 40; die "the API did not answer at $API_URL/api/config."; }
    sleep 2
  done
  echo "API answering at $API_URL"
}

build_static_site() {
  step "Static site (the release's own script, pointed at $API_URL)"
  # The script wants its settings in the environment. They are read from .env.local with Next's own
  # parser, because the file is dotenv, not shell, and sourcing it does not work.
  eval "$(node -e '
    const { loadEnvConfig } = require("@next/env");
    const env = loadEnvConfig(process.cwd(), false, { info() {}, error: console.error }).combinedEnv;
    const want = {
      NEXT_PUBLIC_RPC_URL: env.NEXT_PUBLIC_RPC_URL || env.RPC_URL,
      NEXT_PUBLIC_ESCROW_IMPLEMENTATION_ADDRESS: env.NEXT_PUBLIC_ESCROW_IMPLEMENTATION_ADDRESS || env.ESCROW_IMPLEMENTATION_ADDRESS,
      NEXT_PUBLIC_ESCROW_FACTORY_ADDRESS: env.NEXT_PUBLIC_ESCROW_FACTORY_ADDRESS,
    };
    for (const [name, value] of Object.entries(want)) {
      if (!/^[A-Za-z0-9:\/._-]*$/.test(value || "")) { console.error(name + " in .env.local has characters this cannot pass on"); process.exit(1); }
      console.log("export " + name + "=" + (value || ""));
    }
  ')"
  # The landing pages come from the content repository, as they do for a release. A checkout with
  # edits that cannot be fast-forwarded is used as it stands: previewing edits is what it is for.
  scripts/fetch-content.sh || { [ -d "${CONTENT_DIR:-content}/pages" ] && echo "Building with the landing pages as they are on this machine."; } || die "no landing pages to build with (npm run content)"
  NEXT_PUBLIC_API_BASE_URL="$API_URL" NEXT_PUBLIC_APP_URL="$STATIC_URL" NEXT_TELEMETRY_DISABLED=1 scripts/build-static-export.sh

  step "Starting the static site"
  docker compose up --detach --force-recreate static
}

case "$mode" in
  all)
    build_server_image
    docker compose up --detach --force-recreate webapp-prod
    start_caddy webapp-prod:3000
    build_static_site
    site="$STATIC_URL  (container: the static export)"
    api="$API_URL  (containers: Caddy, the server image)"
    next=""
    ;;
  api)
    build_server_image
    docker compose up --detach --force-recreate webapp-prod
    docker compose rm --stop --force static >/dev/null 2>&1 || true
    start_caddy webapp-prod:3000
    site="$DEV_URL  (this machine: npm run dev:local-api, starting below)"
    api="$API_URL  (containers: Caddy, the server image)"
    next=""
    ;;
  site)
    ensure_dev_api
    docker compose rm --stop --force webapp-prod >/dev/null 2>&1 || true
    start_caddy "$HOST_FROM_CONTAINER:3000"
    build_static_site
    site="$STATIC_URL  (container: the static export)"
    api="$API_URL  (container: Caddy, passing /api on to npm run dev at $DEV_URL)"
    next="Edit pages/api/* and the change is live. A change to a page needs this command again."
    ;;
esac

cat <<DONE

The local stack is up.
  Site   $site
  API    $api
${next:+$next
}Stop it with: npm run local:down
DONE

# The half on this machine runs here, in the foreground, until Ctrl-C.
case "$mode" in
  api)
    # The pages need the stack's API address from the moment they start, so a dev server already
    # on the port cannot be reused: it is replaced.
    if [ -n "$(dev_listener)" ]; then
      dev_is_this_checkout || die "something that is not this checkout's dev server is on :$DEV_PORT. Stop it, then run npm run dev:local-api."
      echo "Replacing the dev server on :$DEV_PORT: the pages must be started with the stack's API address."
      stop_dev_server
    fi
    step "The pages (npm run dev:local-api). Ctrl-C stops them; the containers stay up"
    exec npm run dev:local-api
    ;;
  site)
    # Started by this run: stay with it and show its log. Already running: it is yours, leave it.
    if [ -f "$DEV_OURS" ]; then
      step "The API (npm run dev). Ctrl-C stops it; the containers stay up"
      trap 'echo; echo "Stopping the dev server."; stop_dev_server; exit 0' INT TERM
      tail -n +1 -f "$DEV_LOG" &
      wait $! || true
    fi
    ;;
esac
