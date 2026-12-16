# Payment request links: show the details before sign-in

Decided by the owner, 16 Dec 2026:
- A public read of a request's display terms, ONLY while nobody has claimed it (no buyer wallet,
  no buyer email). Anything else answers exactly like an unknown id.
- The seller's email is shown partly hidden (`ch***@gmail.com`) before sign-in, in full after.
- Links the preview can show skip the intro: details card on top, sign-in underneath, the
  "first time? no account needed" line and "what happens next" steps under the sign-in.
  Links it cannot show keep today's intro → sign-in flow.
- After sign-in the card stays put; only the bottom half changes to the ways of paying.

Steps
- [x] Read the pieces: ReviewRequest, fee quote (public?), WalletChoiceCards, progress steps, API conformance test
- [x] Hand-off spec for contractservice: GET /api/contracts/{id}/preview (docs/handoffs/)
- [x] Webapp API route pages/api/contracts/[id]/preview.ts: public, rate limited, re-masks email
- [x] Hook to read the preview (signed out only); any failure = no preview = today's flow
- [x] ContractPayPage: preview screen (card + sign-in), and the card kept through sign-in/loading
- [x] Tests; full check (npm test, eslint; build:static blocked 16 Dec by another session's unfinished myAPIAccessCode edits — rerun once they land)
- [ ] Commit; release only after contractservice ships the endpoint (API route → cherry first)
