# HW3 - Multi-room realtime chat

Source: task.md section 4, supplied by user. Original PDF and prior Exercises were unavailable; implementation follows supplied consolidated contracts. Each step corresponds to a substantive implementation commit; the decomposition was committed first. No screenshots.

- [x] 01 Two allowed rooms and pure deduplicating reducer (HW3-01).
- [x] 02 Bounded message model, identity fields and indexes (HW3-02).
- [x] 03 Shared modular Google authentication session UI (HW3-03).
- [x] 04 Verified Bearer guard and room-scoped bounded history (HW3-04/05).
- [x] 05 Server-identity message creation and private channel authorization (HW3-06/07).
- [x] 06 Scoped insert-only Change Stream fanout (HW3-08).
- [x] 07 Single-watcher bounded recovery, resume token and shutdown (HW3-09).
- [x] 08 Stable realtime hook, abort cleanup and ID-based history reconciliation (HW3-10/11).
- [x] 09 Accessible composer, two-room navigation and escaped message UI (HW3-12/13).
- [x] 10 Container drawer, hidden/aria-expanded synchronization, keyboard focus, motion and contrast CSS (HW3-14/15).
- [x] 11 Auth/isolation/recovery and mocked 25-event lifecycle tests (HW3-16).
- [x] 12 Deployment blueprint, real local replica-set integration, recovery reconciliation and final checks prepared (HW3-17/19).
- [x] External production deployment and authenticated production measurements (HW3-18); actual results below.

Canonical room IDs: community-appeal and hen-ho. Private channels: private-room-{roomId}. Message event: chat-message. Change Stream is the sole message fanout; history-reconcile is a recovery control event. All signed-in members may access both rooms. History and creation require a verified token; body identity and role spoofing is rejected.

No prior sendSupportMessage exists. HW2 preserves its exact three required tools; staging an appeal never sends chat. Human composer submits directly as an explicit user action.

Validation: npm.cmd test -- hw3: 14 tests passed, including real local MongoMemoryReplSet persistence and Change Stream delivery for 25 distinct scoped messages with mocked Pusher transport. npx.cmd eslint hw3 passed. Production Vite build passed (Rollup removed upstream Zod annotation comments).

Historical initial-delivery gates (hosting/socket/layout/accessibility checks now completed below): Firebase Google popup, credentials/hosting and production browser measurements. CSS contains the exact 600px container query, >=44px controls, reduced motion and #161F30/#F8FAFC bubbles; browser measurements are not claimed. Current deployment URL and measured results are recorded in the completion section below.

Current deployment blueprint: hw3/render.yaml, repository root working directory, one Free Node service serving frontend and API at the same origin. See README for the deployed settings and secret-file configuration.

Final corrective commit 13: history pagination now accepts beforeId paired with before; nextCursor returns {before,beforeId} when more documents exist, ordered by createdAt then _id. beforeId without before or malformed IDs return 400. Legacy before-only requests keep exclusive timestamp semantics and can omit tied timestamps; use returned compound cursor for complete traversal. Real replica-set regression traverses seven identical-timestamp messages in pages of two without gaps, duplicates or room leaks.

Supplied-configuration follow-up (same integration commit as HW1 local runtime): real Firebase custom-token test identities, actual local persistent MongoDB replica set and actual Pusher service were exercised. Two isolated browser contexts each received 25 messages, one active WS each after StrictMode settled, zero new sockets during the messages; room switch closed the old socket and isolated rooms; both signouts left zero sockets. Authenticated container widths 599/600/601 yielded 1/1/2 columns, drawer visibility/aria state matched, axe had no WCAG A/AA violations, and Lighthouse 13.6.0 authenticated local accessibility snapshot scored 100 with screenshot/tracing disabled. Temporary Firebase users/test documents cleaned. This supersedes those local measurement blockers above; human Google popup and source media/native checks remain pending. The production follow-up below supersedes the hosting gate; no navigation/performance score is claimed.

- [x] Deployment request preparation: simplify Render blueprint to one free Node web service serving React and API on one HTTPS origin, include frontend build dependencies, Node 22, explicit region, secret-file path, and public/server environment entries. Default CORS origin resolves Render's actual external URL; regression checks the allowed origin and rejection of unrelated origins. Local lint/build and focused deployment-route tests pass.
- Final preparation verification: full suite 52/52 passed in 21 files, lint and production build passed. This is the fourteenth substantive HW3 commit after the initial delivery and live-service follow-up; no deployment success is inferred from these local checks.
- [x] Create Render service, configure Atlas/secret file, register the actual domain with Firebase, and verify deployed health/auth/realtime after the user supplied the configuration.

Provision-first instruction, 2026-12-11:
- [x] Authenticate supplied Render API key and validate Blueprint against Render API (valid true).
- [x] Create new service lab05-24520211-hw / srv-dce0s0tbedkc73amspc0, Free plan, Singapore; preserve ai-clinic (before/after metadata unchanged, zero mutation calls to its resource).
- [x] Retrieve actual service outbound CIDRs: 74.220.52.0/24 and 74.220.60.0/24, shared ranges. Record assigned URL https://lab05-24520211-hw.onrender.com without claiming successful app availability.
- [x] User completed Atlas configuration; actual cloud connectivity succeeded.
- [x] Configure usable Atlas URI, Firebase domain and secret file; deploy and verify actual hosted health/auth/realtime. Initial provisioning alone was not treated as success.

## Production completion

Production completion, 2026-12-11: https://lab05-24520211-hw.onrender.com is live on Render Free/Singapore with MongoDB Atlas, Firebase and Pusher. Deploy dep-dce0v259fdbs73b5o3i0 runs application commit 3d94f7cdf27b3eb6b544fbbd9032689ca98a98d5. Firebase authorized domains includes the actual hostname. Admin credentials use the provider secret file; secrets remain outside Git. No mutation targeted ai-clinic and no paid service was created.

Actual deployed checks: health, root, reels, telemetry, timeline, llms.txt and robots.txt returned 200; unauthenticated history and invalid tokens returned 401. Genuine Firebase custom-token sessions exercised server ID-token verification (human Google popup remains untested). Eight parallel same-voter endorsements returned one 200/seven 409; cross-alias duplicate returned 409; a second voter brought the counter to two. Synthetic draft staging returned 422. Two isolated Chrome contexts received 25 persisted messages through actual Atlas Change Streams/Pusher; each held one active WebSocket, with zero new sockets during the 25 messages. Room switching isolated messages and closed the previous socket; signout left zero sockets. Container widths 599/600/601 yielded 1/1/2 columns with matching drawer aria/hidden state. Authenticated axe found zero WCAG A/AA violations; Lighthouse 13.6.0 authenticated Chat accessibility snapshot scored 100. This snapshot is not a navigation/performance score or complete WCAG proof. Screenshot/tracing artifacts were disabled, and no report file was created. Temporary users/test records were cleaned, leaving two permanent synthetic reels. Live JS/CSS contained neither the configured Pusher secret nor Firebase private key.

Blueprint aligned with actual repeatable seed/start command and disabled test-binary postinstall. Final full code checks before deployment: 52 tests/21 files, lint and build passed. Final docs/config update checked with git diff --check; no source code change requires repeating the suite. Google popup, native mutation and media FPS/CLS remain unverified.
