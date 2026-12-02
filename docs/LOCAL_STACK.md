# The local stack: production's layout on your machine

`npm run dev` serves the pages and the API from one process on one port. Production does not: the
pages are a static export on Cloudflare Pages, the API is a container on the box, and Caddy sits
in front of the API deciding which origins may call it. Bugs that live in that gap (a cross-origin
rule, a cookie that does not stick, a page that only works when a server renders it) cannot show
up under `npm run dev`.

The local stack runs the same three pieces in Docker, built the way a release builds them:

| Container | Stands in for | Address |
|---|---|---|
| `static` | Cloudflare Pages: serves the static export (`out/`) | http://localhost:8080 |
| `caddy` | Caddy on the box: the `api.stabledrop.me` block of the real Caddyfile | http://localhost:8081 |
| `webapp-prod` | The server image, built by the real `Dockerfile` | reached only through Caddy |

It uses your `.env.local`, so it talks to the same backend services your dev server does.

## Before the first run

- Docker running (Docker Desktop or Colima).
- The `caddy` repo checked out beside this one (`../caddy`). The stack reads its `Caddyfile` and
  uses the same Caddy version.
- A working `.env.local` and installed packages (`npm ci --legacy-peer-deps`).
- Nothing for the landing pages: the static build fetches them from `conduit-ucpi/site-content`
  into `content/` (`npm run content`) and brings them up to date on each run. Edits you have made
  in `content/` are built as they stand. `CONTENT_DIR` points the build at a checkout elsewhere.
- A network the backend in `.env.local` will answer. The test services accept only allow-listed
  addresses, so a VPN usually has to be off.
- In the Privy dashboard, `http://localhost:8080` and `http://localhost:3000` among the app's
  allowed origins. Without it the sign-in pages stay on their loading skeleton.

## Commands

Start here:

```bash
npm run local
```

It asks where you want the pages and where you want the API (a container, or `npm run dev` on
this machine), builds and starts the containers, and then runs the half you kept on this machine
itself. That half stays in the foreground of your terminal: Ctrl-C stops it and leaves the
containers up. The commands below are the same choices without the questions.

| Command | In containers | You run | Site | API |
|---|---|---|---|---|
| `npm run local:up` | site, Caddy, server | nothing | :8080 | :8081 |
| `npm run local:up:api` | Caddy, server | nothing: it starts the pages (`dev:local-api`) | :3000 | :8081 |
| `npm run local:up:site` | site, Caddy | nothing: it starts the API (`npm run dev`) | :8080 | :8081, passed on to :3000 |
| `npm run local:down` | stops the containers, and a dev server the stack started | | | |

A dev server of this checkout that is already on :3000 is handled for you. Where it will do (as
the API, in `local:up:site`) it is reused and left running afterwards. Where it will not (as the
pages, in `local:up:api`, which must start with the stack's API address) it is stopped and
replaced. Anything else on :3000 is left alone and the command stops with a message.

Which one:

- **Checking a change before a release:** `local:up`. Everything is the release build. Each run
  rebuilds both halves and takes several minutes.
- **Working on pages:** `local:up:api`. Pages hot-reload on :3000 and call the containerised API
  through Caddy.
- **Working on API routes (`pages/api/*`):** `local:up:site`. Route edits are live at once. A page
  edit needs the command again, because the site is a static build.

A half run by `npm run dev` is a dev build. It shows your change working behind production's Caddy
rules; it does not show that half will work once released. Only `local:up` does.

## What is the same as production, and what is not

The same:

- The server image comes from the real `Dockerfile` and `scripts/build-server-bundle.sh`, built on
  Linux, and without the landing pages (`CONTENT_PAGES=off`), as a cherry release builds it.
- The static site comes from `scripts/build-static-export.sh`.
- Caddy's rules are lifted from the production `Caddyfile` at start-up, not copied by hand
  (`scripts/local-stack/api-caddyfile.py`). Change the production file, run the command again, and
  the local rules follow.

Different, on purpose:

- Plain http on localhost: no TLS, and no "Cloudflare only" filter.
- The session cookie loses its `Domain` on the way out of Caddy. The userservice in `.env.local`
  is a deployed one and sets the cookie for its own domain, which a browser on localhost discards.
  The dev server makes the same adjustment.
- `/api/results`, `/resultservice/*`, `/.well-known/jwks.json` and `/.well-known/mcp.json` answer
  502. Caddy sends them straight to containers that exist only on the box.
- `public/_headers` is not applied (Cloudflare Pages reads it; the local `static` container does
  not), so there is no Content-Security-Policy header locally.

## Your settings and secrets

- Settings come from `.env.local` and nowhere else. Two are overridden: the site's address
  (`NEXT_PUBLIC_APP_URL`) and the API's (`NEXT_PUBLIC_API_BASE_URL`).
- `.env.local` is mounted read-only into the build and passed to the running server container. It
  is removed from the build output before the image is made, so it is in no image.
- Everything generated lands in `.local-stack/`, `out/` and `.next/`, all ignored by git. The
  images stay in your local Docker; nothing pushes them.
- Do not put `NEXT_PUBLIC_API_BASE_URL` in `.env.local`. The stack sets it itself, and with it
  there `npm run dev` sends its pages' API calls wherever it points.

## When it goes wrong

| What you see | Why | What to do |
|---|---|---|
| Sign-in page stuck on grey placeholders | Privy does not allow the origin | Add `http://localhost:8080` in the Privy dashboard |
| Signed in, but everything says you are not; server log says `Refused, no session (401)` | The session cookie was not kept | Sign out and in again. If it persists, check the `Set-Cookie` on `/api/auth/siwe/verify` carries no `Domain` |
| "the API did not answer", or the server log says `fetch failed` / `ERR_HTTP2_STREAM_ERROR` | The test backend in `.env.local` only answers allow-listed addresses (`only_us` in the Caddyfile) and drops everyone else. A VPN, or a changed home address, puts you outside it | Turn the VPN off, or get your address added to `only_us`. `curl https://stabledrop.me/cdn-cgi/trace` shows the address you are seen as |
| "something that is not this checkout's dev server is on :3000" | Another program holds the port the dev server needs | Stop it and run the command again |
| `npm run dev did not answer` | The dev server the stack started failed | Read `.local-stack/dev.log` |
| `api-caddyfile: expected one …` | The production `Caddyfile` changed shape | Update `scripts/local-stack/api-caddyfile.py` to match; it refuses to guess |
| "port is already allocated" | Something else holds 8080 or 8081 | Stop it, or `npm run local:down` |
| `public/sitemap.xml` shows as modified | Every build rewrites its dates | `git checkout public/sitemap.xml` |

Logs: `CADDY_IMAGE=x docker compose logs -f webapp-prod` (the variable only has to be set; the
compose file insists on it because the script normally supplies it).

## The files

- `docker-compose.yml`: the three containers.
- `scripts/local-stack/stack.sh`: builds and starts them; the npm commands call it.
- `scripts/local-stack/api-caddyfile.py`: writes the API's Caddy config from the production one.
- `scripts/local-stack/Caddyfile.static`: the stand-in for Cloudflare Pages.
