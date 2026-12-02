# Content repo: letting non-developers edit the site's pages

**Goal:** the words on the site's content pages live in a separate repository that people outside
the engineering team can edit, without being able to affect the app, a signed-in user's session or
anything a user is asked to sign.

**Status (2 Dec 2026):**

| Step | State |
|---|---|
| 1. A page is a file, not code | Released: cherry-v39.03.4 / cloudflareRelease-v39.03.4 |
| 1a. Separate the builds | Released: cherry-v39.03.5 / cloudflareRelease-v39.03.5 |
| 2. Move the files to their own repo | Done in both repos; takes effect at the next cherry release |
| 3. Content gets its own publish lane | Not started |
| 4. The editing screen | Not started |
| 5. Widen it | Not started |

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
- **The server build** never fetches it (step 1a).
- **Developers** run `npm run content` once (`scripts/fetch-content.sh`); the local stack does it
  for them. `CONTENT_DIR` points the loader, the sitemap and the tests at a checkout elsewhere.
- **The content repo checks its own pull requests**: a workflow there checks out this repo's
  `main` and runs the same two test files, with no secret and a read-only token. It is a courtesy
  to the editor; the static build's own run is the gate.
- **Its main branch is protected**: a pull request, the check passing, and the owner's approval
  (CODEOWNERS). Admins can still push directly.
- Images, when they arrive: PNG, JPEG or WebP only (an SVG can carry script).

Not changed by this step, and the reason step 3 exists:

- A content change still reaches the site only through a cherry release and a Cloudflare release.
- A cherry release whose commit already has a stored static site does not rebuild it, so
  re-running a release does not pick up newer content. Content needs a new commit here until the
  content lane exists.
- The content check runs against this repo's `main`, not the commit that is live.

## Step 3: content gets its own publish lane

- Today a static publish needs a `cherry` release with required reviewers. A typo fix should not.
- The stored static site is named by app commit alone (`cherry-<sha>`). The content lane has to
  name its builds by app commit and content commit, or it would overwrite what a rollback needs.
- New workflow: a merge to the content repo's main branch rebuilds the static site from the
  **app commit that is live** plus the new content and publishes it to Cloudflare Pages. Never
  the latest `main`: a wording fix must not ship unreleased app code.
- It uses production's public settings and the Cloudflare publish token, and nothing else.
- The approval gate for content becomes pull-request review on the content repo, so that staff
  can release without the owner approving each publish. The Cloudflare publish sits behind an
  approval today (`github-pages` environment); the content lane needs its own rule.
- No server image is built and nothing on the box changes.

## Step 4: the editing screen

- A git-based CMS (Decap is the default choice) over the content repo: sign in with GitHub, edit
  a form generated from the page shape, save opens a pull request.
- Every pull request gets a Cloudflare Pages preview. Previews are on a `pages.dev` address the
  API does not trust, which is what we want.

## Step 5: widen it

- FAQ (`config/faq`), then homepage copy, menu labels and footer links, the same way.
- Stays in this repo: interactive pages (savings calculator, demos), anything signed in, and the
  terms, privacy and dispute policies, which are legal text and keep the stricter gate.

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
