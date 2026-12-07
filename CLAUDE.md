# CLAUDE.md

Read `~/conduit-ucpi/AI_RULESET.md` before any coding task. This file holds what is particular to
the webapp.

## Repository boundaries

This agent works inside `webapp/` only. Changes needed in a sibling service are written down and
handed back to the owner.

## Full check

Every change leaves all of these green:

```bash
export PATH=/opt/homebrew/bin:$PATH   # arm64 node first, or Jest fails loading the SWC binary
npm test                               # type-check, API conformance, then the whole Jest suite
npx eslint <changed files>
```

- `npm run lint` does not work: Next.js 16 removed `next lint` (see `.claude/lessons.md`). Run
  ESLint directly until the script is fixed.
- The API conformance step reports 6 non-conforming calls that were already there on
  2026-12-07 (email, fanouts, combined-contracts). A new one is a regression.

## Releasing

Tag patterns, from `.github/workflows/build.yml`:

| Tag | What it does |
|---|---|
| `test*` | Builds the image with the `test` environment's settings and deploys it to the test box. |
| `cherry*` | Builds the image with the `cherry` environment's settings and deploys it to webapp-prod (which api.stabledrop.me proxies). Also builds the static site (`-static:cherry-<sha>`) and publishes nothing. |
| `cloudflareRelease-v*` | Publishes the static site that the cherry release of the same commit built to Cloudflare Pages (stabledrop.me). Builds nothing and touches no box. |
| `v*` | Builds and deploys with the `production` environment's settings. |

A change spanning the client and the API routes is two tags, API first: `cherry-v*`, then
`cloudflareRelease-v*` once webapp-prod is serving the new routes.

## Logs

The `FUNDING EVENT <event>` lines from `pages/api/funding-event.ts` record what buyers do on the pay
screen (see the README). Query recipe and label names: to be written in by the owner.

## Source of truth for product facts

Not yet named. Ask the owner before stating any fee, limit, feature or timescale.
