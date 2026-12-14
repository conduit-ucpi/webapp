# Content repo: letting non-developers edit the site's pages

**Goal:** the words on the site's content pages live in a separate repository that people outside
the engineering team can edit, without being able to affect the app, a signed-in user's session or
anything a user is asked to sign.

**Status (12 Dec 2026):**

| Step | State |
|---|---|
| 1. A page is a file, not code | Released: cherry-v39.03.4 / cloudflareRelease-v39.03.4 |
| 1a. Separate the builds | Released: cherry-v39.03.5 / cloudflareRelease-v39.03.5 |
| 2. Move the files to their own repo | Released: cherry-v39.03.7 / cloudflareRelease-v39.03.7 |
| 3. Content gets its own publish lane | Live since 2 Dec 2026; publishes with no approval. Timed by a Cloudflare Worker since 3 Dec |
| 4. The editing screen | Not started |
| 5. Widen it | Homepage, FAQ, menu and footers: built 12 Dec 2026, not yet released |

**The requirement that shapes the order:** staff must be able to release a content change without
a server build. So the server has to stop carrying the content before the content moves out.

## The rule that makes it safe

Contributors supply **data, never code**.

The content pages are served from `stabledrop.me`, the same origin as `/create` and `/dashboard`.
The API trusts that origin (Caddy's CORS rule) and the browser attaches the signed-in user's
session to any request a script on it makes. Userservice verifies the session; it cannot tell
which page's script sent the request. So a script on a content page could act as whoever is
signed in, and could draw its own "sign this" prompt on a domain the user trusts.

A content file is therefore JSON holding text in a small Markdown dialect (paragraphs, lists,
bold, `code`, links). It is rendered by this repo's template inside this repo's header and footer.
There is no way to express a script, a style or raw HTML in it, and the loader refuses anything
that is not a plain web link.

Alternatives considered and set aside:

- **A separate marketing site, with the app on `app.stabledrop.me`.** The usual industry answer,
  and the only one that gives contributors free rein over layout and scripts. Set aside because
  every live pay link, email link and plugin embed points at `stabledrop.me` app pages.
- **Framing the app inside static pages.** Wallet sign-in is fragile in frames, and box-served
  signing screens would undo the static-frontend migration (STATIC_FRONTEND_MIGRATION_PLAN.md).
- **A hosted headless CMS.** Same model as this plan with a nicer editor, at the price of a
  monthly fee and another company in the publishing path. Still open as a later upgrade.

## Step 1: a page is a file, not code (this repo, no visible change)

- Each landing page is one JSON file under `content/pages/` (since step 2, a checkout of the
  content repo). Its address is its location:
  `content/pages/for/merchants/stop-chargebacks.json` is `/for/merchants/stop-chargebacks`.
- `lib/content/landingPages.ts` reads and validates them at build time. An invalid file fails the
  build, naming the file and the field.
- One catch-all route, `pages/[...slug].tsx`, builds a page for every file. It replaces the 58
  three-line route files. Adding a page needs no code.
- The content is no longer in the browser bundle: each page receives only its own data.
- `scripts/generate-sitemap.js` lists the content files alongside the page files.
- The content tests (`__tests__/config/landingPages.test.ts`) run against the files.

Validation in the loader:

- the exact shape in `lib/content/types.ts`, with no unknown fields;
- every link, in a field or inside Markdown, is site-relative (`/…`), `https://…` or `mailto:…`;
- no file sits at an address a real page file already owns.

## Step 1a: separate the builds (this repo)

Until now one job built the server image and then the static site. Two things change.

**The static site is built by a job of its own** (`build-static` in `.github/workflows/build.yml`).

- It names no secret except the registry login. It is the job that will read the content repo,
  which people outside engineering can write to; the server build beside it is handed production
  secrets. Separate jobs keep the two apart, because a job only receives the secrets it names.
- The box deploy waits for it as well as for the server image, so a cherry release that cannot
  make a static site still stops before it changes webapp-prod.
- The Cloudflare release is unchanged: it publishes what cherry stored and builds nothing.

**Every server image is built without the content pages** (`CONTENT_PAGES=off`), test and
production alike.

- With it, `pages/[...slug].tsx` makes no pages and never opens `content/`, and the sitemap
  script leaves them out. `__tests__/pages/content-route.test.ts` holds it to reading no file.
- So a content change never needs a server build, and the server build will not depend on the
  content repo once the files move there.
  (Step 5 changed this for the site-wide files: see there.)
- Visible effect: the boxes' own copies of the landing pages go. `api.conduit-ucpi.com/pricing`
  and `test.conduit-ucpi.com/pricing` answer 404, as do the other landing pages there. Nobody is
  meant to read the site from a box; `stabledrop.me` is the site. App pages and the API on both
  are unaffected.
- The static export ignores the setting.

**There is no static site for the test environment, on purpose** (decided 2 Dec 2026). A `test`
tag builds and deploys the server only. Giving test its own static site was looked at and set
aside: the test API refuses a CI build's request for its config (it answers allow-listed
addresses only), the standard deploy ships one container per repo per environment, and Caddy's
test host would need re-routing. Instead:

- the static build is checked before a release on the local stack (`npm run local:up`,
  docs/LOCAL_STACK.md), which runs the release's own build scripts;
- content previews will come from the content lane as Cloudflare preview links (step 4).

## Step 2: move the files to their own repo

The pages live in [conduit-ucpi/site-content](https://github.com/conduit-ucpi/site-content)
(public), as `pages/**.json`. They are no longer in this repo: `content/` is git-ignored and is a
checkout of that one.

- **Public on purpose.** Everything in it is published anyway, the static build can fetch it with
  no token (so that job still names no secret), and required reviewers on a publish only work on
  public repos on our GitHub plan. The cost: drafts and pull requests are visible before release.
- **The static build** (`build-static`) checks it out into `content/`, runs the content checks
  (`npm run check-content`) and then builds. A failing check stops the release before the box
  deploy. The job logs the content commit it built from.
- **The server build** never fetched it (step 1a). Since step 5 it does, for the `site/` files only.
- **Developers** run `npm run content` once (`scripts/fetch-content.sh`); the local stack does it
  for them. `CONTENT_DIR` points the loader, the sitemap and the tests at a checkout elsewhere.
- **The content repo checks its own pull requests**: a workflow there checks out this repo's
  `main` and runs the same two test files, with no secret and a read-only token. It is a courtesy
  to the editor; the static build's own run is the gate.
- **Its main branch is protected**: a pull request, the check passing, and the owner's approval
  (CODEOWNERS). Admins can still push directly.
- Images, when they arrive: PNG, JPEG or WebP only (an SVG can carry script).

Not changed by this step (step 3 deals with the first):

- A content change reaches the site only through a release.
- A cherry release whose commit already has a stored static site does not rebuild it, so
  re-running a release does not pick up newer content.
- The content repo's pull-request check runs against this repo's `main`, not the commit that is
  live. The content lane's own check runs against the live commit.

## Step 3: content gets its own publish lane

A merged content change goes live without an app release, a server build or anything on the box.

**How a change travels**

1. An editor's pull request on the content repo passes its check and is approved and merged.
2. Within about ten minutes `content-watch.yml` here notices that the pages on `stabledrop.me`
   are not the pages on the content repo's main branch, and starts `content-publish.yml`.
   It is started by a Cloudflare Worker on a ten-minute timer (`infra/content-watch-cron`),
   because GitHub never ran the workflow's own schedule.
3. Its build job rebuilds the static site and stores it. No approval, no secrets.
4. Its publish job uploads the stored site to Cloudflare Pages, with no further approval (see
   Approval below).

**What is built: the app commit that is live, plus the content.** Never `main`: a wording fix
must not ship unreleased app code.

- Every static build now publishes `/version.json` (app commit, release tag, content commit, and
  the id of the pages folder). The lane reads the live one to learn what is on the site.
- The app code is checked out at that commit and built with the settings its own cherry release
  used. Those settings are stored beside the site in its image (`static-build.env`, never
  published as a file; `NEXT_PUBLIC_*` only, so all already public). The build job therefore
  needs no release environment and holds no production secret.
- The content checks run again against that app commit and fail the publish.

**Why the content repo does not trigger it.** To start a workflow here it would have to hold a
token that can act on this repo, in a repo people outside engineering can write to. So it holds
nothing, and a watcher here polls two public things every ten minutes.

**Why the timer is on Cloudflare.** The watcher's own schedule never fired: no scheduled run
between 2 and 3 Dec 2026, with the workflow active, runs by hand working, GitHub reporting no
incident, and two re-registering pushes. GitHub gives no reason, and its community forum has the
same report from others through 2026 with no fix. So a Worker makes the same comparison and
starts the watcher when the pages differ; each run logs a line (Cloudflare → Workers →
`stabledrop-content-watch` → Logs). It holds a token that can start workflows in this repo and
nothing else. If its token expires, content stops publishing by itself until it is replaced.

**Approval.** A publish the watcher starts for the latest pages goes out with no approval in
this repo (decided 2 Dec 2026): the gate is the pull request on the content repo. So what the
content repo's branch rules allow onto its main branch is what reaches the site.

- Today that repo's only named reviewer is the owner, and admins can merge without review.
  Tighten that (more reviewers in CODEOWNERS, rules applied to admins) before giving more people
  merge rights.
- A publish started or re-run by hand, and any rollback, still waits for the same approval as a
  Cloudflare release.
- The switch is the repository variable `CONTENT_AUTO_PUBLISH`. Set it to anything but `on` and
  every publish waits for approval again.
- The unapproved path uses the `content-publish` environment: no reviewer, main branch only, its
  own copy of the Cloudflare token.

**Details that matter**

- A change to the content repo's README or workflow alone is not published: the watcher compares
  the pages folder, not the commit.
- A publish that was refused or failed is not asked for again. Start one by hand: Actions →
  Content publish → Run workflow.
- An approval given late does not take the site backwards: the publish job stops if its content
  is no longer the latest.
- **Rollback:** each build is stored as `webapp-static:content-<app sha>-<content sha>`. Run
  Content publish by hand with the older content commit and `allow_older`. The watcher will not
  undo it.
- An app release carries the content it was built with at cherry time. If that is older than
  what the content lane last published, the watcher asks for a fresh content publish on the new
  app commit.
- Content publishes and Cloudflare releases share one queue, so two never overlap.
- The lane works only for app commits released after it was added (they have `/version.json`
  and stored settings). Before that the watcher does nothing.

## Step 4: the editing screen

- A git-based CMS (Decap is the default choice) over the content repo: sign in with GitHub, edit
  a form generated from the page shape, save opens a pull request.
- Every pull request gets a Cloudflare Pages preview. Previews are on a `pages.dev` address the
  API does not trust, which is what we want.

## Step 5: widen it

Done ahead of step 4 (12 Dec 2026): the homepage, the FAQ, the menu and the footers.

- They are five files in the content repo's `site/` folder, beside `pages/`: `home.json`,
  `faq.en.json`, `faq.es.json`, `menu.json` and `footer.json`. English and Spanish both moved.
- **The menu, the homepage and its footer gained Spanish on 14 Dec 2026**: `menu.es.json`,
  `home.es.json` and `footer.landing.es.json`, each held to the links of its English file. The
  English files kept their names because the released app reads them by name. They were English
  only in the app before the move, and nobody saw it: our own brand named English as its
  language, which outranks the browser, so no visitor was shown Spanish without `?lang=es`.
  A component reads them through `usePageLocale` (config/locales).
- **The landing pages gained Spanish the same day**: `name.es.json` beside `name.json`, read by
  `loadSpanishLandingPages` and handed to the page as `es`. It is not a page of its own (no
  address, not in the sitemap), and the HTML as served is English: the language is only known in
  the browser, so search engines saw English at that address.
- **Spanish got addresses of its own the next day (15 Dec 2026)**: `/es`, `/es/faq` and
  `/es/<landing page>` (`pages/es/`), Spanish in the HTML as served. A page with both addresses
  is in the language of its address and no longer follows the browser there; each names the
  other (`hreflang`, `components/SEO.tsx`), the sitemap lists both, the header has a link across
  and offers Spanish to a Spanish browser on the English page. It does not redirect. Rules and
  reasons: `lib/content/addresses.ts`. Only Spanish that is fit to show has an address. `__tests__/config/landingPagesSpanish.test.ts`
  prints a warning for Spanish that is missing, behind its English or not in our words. It never
  fails a build (owner's decision, 14 Dec 2026): until the Spanish is put right, that page is
  shown in English. Nothing translates automatically and no build holds an API key: a
  person runs `tools/translate/translate.mjs` in the content repository, or writes the Spanish by hand.
- The app's own pages that had English in their TSX (how-it-works, sell, plugins, demos, shopify,
  the savings calculator, early-payment-offer, liquidity, offers) each got a catalogue of their
  own under `config/locales/pages/`. The legal texts and `/white-label` stay English.
- `lib/content/siteContent.ts` holds each to an exact shape with the landing pages' own checks
  (`lib/content/checker.ts`): no unknown field, every link a `/path`, `https://` or `mailto:`.
  A menu link alone may start with `{api}`, for the API's own host.
- **They are bundled, not handed to a page as props.** The menu and footers are on every page
  and the FAQ picks its language in the browser. `scripts/sync-site-content.js` copies the files
  into `lib/content/site-data/` (git-ignored) before every dev server, build, type-check and
  test run (npm `pre` scripts), and `lib/content/site.ts` checks them where they are bundled, so
  a wrong file stops the build.
- **The server build reads the content repo for these** (decided 12 Dec 2026). This reverses
  step 1a's rule for the `site/` files only: every page a server image makes draws the menu and
  a footer, and the test site is server-only. The landing pages are still left out
  (`CONTENT_PAGES=off`). What keeps outside-editable input safe in a job that holds production
  secrets is that nothing from the content repo is run and every field is checked; the
  separate-jobs argument no longer applies to that job.
- **A box carries them as they were when it was built.** stabledrop.me picks a change up within
  minutes through the content lane; `test.conduit-ucpi.com` and the API host at their next
  release.
- **The content lane watches both folders.** `/version.json` names the `site` folder as well as
  `pages`, and the watcher, the publish's "still the latest?" check and the Cloudflare timer
  compare both. An app released before this names no `site` folder, and a change to those
  files is then nothing to publish.
- The app keeps what is code: addresses, the signed-in account links, the "Try" menu's choices,
  and the three action labels in the bar (`nav.try`, `nav.pay`, `nav.requestPayment`).
- Stays in this repo: interactive pages (savings calculator, demos), anything signed in, and the
  terms, privacy and dispute policies, which are legal text and keep the stricter gate.

Releasing it, in this order:

1. Merge the content repo's change (the `site/` files, and its check running
   `npm run check-content`). The live app ignores the folder.
2. Release the app: cherry, then Cloudflare.
3. Deploy the timer: `cd infra/content-watch-cron && node check.mjs && npx wrangler deploy`.
   Until then a change to `site/` alone is not noticed by the timer; a page change still is,
   and carries the newest `site/` files with it.

## Decisions

| Question | Decision |
|---|---|
| Content format | JSON. No parser dependency, strict, and what a CMS form writes anyway. |
| Does an app release pin a content version? | No: it takes the latest. Content is validated at every build. |
| Who merges content? | dave approves each pull request to begin with; loosen once the checks have proven themselves. |

## Open

- Spanish: the landing pages are English only today. The file layout leaves room for
  `content/pages.es/` but nothing reads it.
- Whether editors may add a page that the menu does not link to (the menu is still code, in
  `components/landing-test/content.ts`).
