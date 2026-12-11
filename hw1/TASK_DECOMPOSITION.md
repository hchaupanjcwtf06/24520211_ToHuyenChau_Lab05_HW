# HW1 - Telemetry reels

Source: supplied task.md section 2 (PDF unavailable pending user input). Each numbered implementation batch below is a meaningful commit; update this file in each batch. Shared repository, own hw1 directory. No screenshots.

- [x] 01 Safe React 19 / Express 5 foundation and configuration (HW1-01).
- [x] 02 Pure reducer, split contexts, theme and render isolation (HW1-02).
- [x] 03 Evidence schema, numeric metadata and indexes (HW1-03).
- [x] 04 Explicit synthetic provenance, repeatable seed/import (HW1-04).
- [x] 05 Validated pagination/filter API and safe errors (HW1-05).
- [x] 06 Firebase modular client and Admin identity guard (HW1-06).
- [x] 07 Unique signature model and transactional endpoint aliases (HW1-07/08).
- [x] 08 Replica-set concurrency/rollback/auth integration tests (HW1-09).
- [x] 09 Abortable fetching, derived filters and pagination (HW1-10/11).
- [x] 10 Vertical snapping and visibility playback lifecycle (HW1-12/13).
- [x] 11 Pure telemetry HUD, accessible controls/marquee, petition UI (HW1-14/15/16).
- [x] 12 Frontend regression tests, final build/lint/test, setup contracts (HW1-17/18).

Acceptance: 100dvh/native snap, observer threshold .75, guarded playback, thresholds 59.4/55, unavailable measurements explicit, immutable derived views, server identity SHA256(ip+uid), unique signature and atomic transaction, duplicate 409, both aliases, no raw IP persistence. Actual performance/provenance/auth verification requires real inputs.

Status: user confirmed no Exercises source exists and authorized new implementation. Original PDF is unavailable; task.md is the supplied specification. Official publication context is linked in caseSource.js, checked 2026-12-11; the source supplies a date only, not an exact UTC instant or measured telemetry. Permitted media, measured gameplay data, Firebase/Atlas/Pusher credentials and hosting access remain external blockers. Never mark these integrations verified without running them.

Verification: HW1 19 tests passed (11 files), including an actual isolated MongoDB 7.0.14 replica set for same-voter concurrency, distinct voters, rollback, cross-route uniqueness, invalid ID/missing reel/auth rejection. Production build and ESLint passed. Global final suite: 50 tests passed across 21 files. Chrome headless at 390x844, synthetic fixtures and unconfigured auth: axe WCAG A/AA checks found zero violations on Reels, Copilot and Chat fallback; no horizontal overflow or uncaught page errors. These checks do not measure real authenticated chat, Lighthouse score, playback FPS or CLS. No gameplay media exists to measure playback.

Implementation groups consolidate the original 18 tasks into 12 meaningful commits. While MongoDB binary downloaded, independent fetch/filter UI work proceeded before the integration-test commit; all planned behaviors were retained. Contract: both PATCH endorse and POST signatures share one transaction, E11000 is 409, server SHA256(req.ip+verified UID), no nontransactional fallback. Existing likes migration is not needed because the repository/database started empty; for an existing database do not import over counters or delete duplicates, inspect and migrate explicitly first.

Final shared documentation records all actual homework commit hashes/messages in README and actual defects in AI_FAILURE_AUDIT. Final repository regression after HW3 cursor correction: 51/51 tests passed in 21 files, lint passed. Repository pattern scan found no credential matches in Git history and no tracked local .env or task.md; this is a pattern check, not a guarantee about all possible secrets. UTF-8 headings/status text normalized without changing requirements.

- [x] 13 User-supplied configuration follow-up: repair local Admin credential path, reuse/adapt Exercise 3 persistent replica-set/development launcher, isolate HW database from standalone service, and verify actual Firebase ID-token protected endorsements with real MongoDB and Pusher. Eight parallel same-voter requests: one success/seven conflicts; cross-alias duplicate rejected; second voter increments to two. Test users/reel/signatures/messages removed after checks. Original commits preserved, this is an additional genuine setup/integration commit after the initial delivery.

Current credentials are accepted by Firebase/Pusher; local replica set is ready. Google provider initialization and authorized local domains checked; human Google popup completion, media and hosting/native integration remain pending. Existing 51-test suite, lint and build pass. See root README for exact current live-check results rather than treating the initial credential blockers above as current.

Render deployment preparation: server origin defaults to documented RENDER_EXTERNAL_URL when CLIENT_ORIGIN is absent; explicit origins are whitespace-trimmed. Added a regression that allows the deployment origin and does not grant CORS to an unrelated origin. This accompanies the HW3 single-service hosting configuration; local env and credentials stay unchanged.


Production follow-up: Production completion, 2026-12-11: https://lab05-24520211-hw.onrender.com is live on Render Free/Singapore with MongoDB Atlas, Firebase and Pusher. Deploy dep-dce0v259fdbs73b5o3i0 runs application commit 3d94f7cdf27b3eb6b544fbbd9032689ca98a98d5. Firebase authorized domains includes the actual hostname. Admin credentials use the provider secret file; secrets remain outside Git. No mutation targeted ai-clinic and no paid service was created.

Hosted Atlas transactions passed with real verified Firebase ID tokens: eight parallel same-voter endorsements produced one success/seven conflicts; cross-alias duplicate rejected, second voter succeeded, final counter two. Invalid token returned 401. Synthetic fixtures remain explicitly labeled; temporary test users/reel/signatures were removed. Full final code suite: 52/52, lint and build passed. These actual checks supersede earlier hosting/credential blockers; human Google popup and permitted measured source media/FPS/CLS remain pending.
