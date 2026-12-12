# Content watch timer (Cloudflare Worker)

Starts the app repository's **Content watch** workflow whenever the pages or the site-wide files
(homepage, FAQ, menu, footers) on stabledrop.me are not those on the content repository's main
branch. Runs every ten minutes.

It exists because GitHub never ran that workflow's own schedule (see the comment at the top of
`src/index.js`, and step 3 of `CONTENT_REPO_PLAN.md`).

## Seeing it work

Cloudflare dashboard → Workers & Pages → `stabledrop-content-watch` → Logs. Every run logs one line:

- `up to date (pages 540601e5, site 1c2d3e4f)`: nothing to do;
- `started the watcher: site has pages …, content repository has …`;
- `FAILED to start the watcher (…)`: the token has expired or lost its permission.

## Deploying

```
cd infra/content-watch-cron
node check.mjs
npx wrangler deploy
npx wrangler secret put GITHUB_TOKEN     # only the first time, or when the token is replaced
```

`GITHUB_TOKEN` is a fine-grained personal access token: repository access **only
conduit-ucpi/webapp**, permission **Actions: read and write**, nothing else. It is stored in
Cloudflare and nowhere else. When it expires the log shows `FAILED … 401`; make a new one and run
the `secret put` line again.

## Turning it off

`npx wrangler delete`, or remove the cron trigger in the dashboard. Content then goes live only
when someone runs Content watch by hand.
