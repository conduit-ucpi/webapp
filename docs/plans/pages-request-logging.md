# Cloudflare Pages request logs → Grafana Loki

Goal: one Loki line per page load on stabledrop.me (Cloudflare Pages), label `container="cloudflare-pages"`,
IP masked, sent in the background so the visitor never waits. No Cloudflare plan change.

- [x] Check Cloudflare behaviour: do `_headers` still apply behind a middleware; what happens past the free quota
- [x] Pure log-line builder in `lib/` (what is logged, masking, which requests count as page loads) + Jest tests
- [x] `functions/_middleware.ts`: serve via next(), push to Loki in waitUntil, never throw
- [x] `_routes.json` (or equivalent) so assets do not invoke the function
- [x] Deploy job ships `functions/`: wrangler 3.90.0 reads ./functions from its cwd (the checkout root), no workflow change. functions/tsconfig.json sets es2022 (root es5 broke the bundle).
- [x] Full check: npm test, eslint, build:static (homeVariants guard updated: it banned _routes.json; now bans _worker.js and any Function but the middleware)
- [ ] Owner, BEFORE the cloudflareRelease tag (Pages secrets apply from the next deployment):
  - Pages project > Settings > Runtime > Fail open
  - Grafana Cloud access policy, scope logs:write only; token as Pages secret LOKI_TOKEN, LOKI_USER = 1793531 (production env)
- [ ] Commit, cherry tag, cloudflareRelease tag
- [ ] Verify lines arrive in Loki
