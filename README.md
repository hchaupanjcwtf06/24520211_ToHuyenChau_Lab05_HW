# Lab 05 - To Huyen Chau - 24520211

**Live application: [Open all three homeworks](https://lab05-24520211-hw.onrender.com)** — use the Reels, Copilot and Chat tabs.

[GitHub repository](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW). One integrated React 19 / Express 5 app with three separate homework directories. Shared configuration, one README and one [AI failure audit](AI_FAILURE_AUDIT.md).

| Folder | Responsibility | Plan |
| --- | --- | --- |
| hw1 | Reels, provenance, pure state, Firebase identity, transactional petitions, app/runtime | [Tasks](hw1/TASK_DECOMPOSITION.md) |
| hw2 | Three native tools, telemetry/timeline reads, consent-gated private drafts | [Tasks](hw2/TASK_DECOMPOSITION.md) |
| hw3 | Two authenticated rooms, private Pusher, MongoDB Change Streams, adaptive chat | [Tasks](hw3/TASK_DECOMPOSITION.md) |

Specification is the supplied local `task.md`, intentionally untracked. Original PDF was unavailable for direct comparison. User confirmed no completed Exercises existed and authorized building the missing foundations. Original 52 planned batches were consolidated into 37 genuine homework commits: HW1 12, HW2 12, HW3 13, plus two shared planning/final documentation commits (39 total). The additional HW3 fix prevents history pagination from losing messages with identical timestamps. Every homework batch updates its own decomposition; no empty commits or rewritten history. At least two foundation commits satisfy the supplied Sprint 1 atomic-commit instruction.

Follow-up after the user supplied service configuration: one additional substantive HW1 commit adds a persistent local replica-set launcher adapted from the user's existing Exercise 3 and records real integration checks. All original 39 commits are preserved; the count at that stage was 40 (HW1 13, HW2 12, HW3 13, shared 2). The initial-delivery ledger below preserves its original hashes; the follow-up commit is identified by `chore(hw1): adapt supplied services and verify live integrations`.

Subsequent deployment-request preparation adds `chore(hw3): prepare single-origin Render deployment`, preserving all earlier commits: 41 total (HW1 13, HW2 12, HW3 14, shared 2). Provisioning and production verification were completed in the subsequent follow-ups below. With provisioning and this final deployment-record commit, the repository has 43 commits (HW1 13, HW2 12, HW3 16, shared 2).

## Run locally

Requires Node 22.12+ and a MongoDB replica set (local or Atlas); transactions and Change Streams require a replica set. Standalone MongoDB is insufficient and there is no silent transaction fallback.

```sh
npm ci
# A local .env has already been created; on a fresh clone copy .env.example to .env.
npm run seed
npm run server
# In a second terminal:
npm run dev
```

Open http://127.0.0.1:5173. The API defaults to port 3001. Seed is repeatable, uses `$setOnInsert`, preserves existing counters and inserts two explicitly synthetic records without invented media or measurements. No initial user messages are invented. Use the Reels, Copilot and Chat controls to switch views; rooms are selected inside Chat.

Local managed alternative: set MONGOD_BIN to an installed `mongod` executable and use the example URI `mongodb://127.0.0.1:27021/lab05_24520211_hw?replicaSet=lab05hw`, then run `npm run dev:full` to start the dedicated database, API and Vite together. Run `npm run seed` in another terminal once. `npm run db` starts just this replica set. Local database files persist in ignored `.local-data/mongo`. The launcher only manages 127.0.0.1:27021/lab05hw, leaving the existing standalone MongoDB service on 27017 intact. With Atlas or another replica set, use the separate seed/server/dev commands instead. The launcher and development process lifecycle adapt existing Exercise 3 code found under the user's Lab06/Lab05 directory rather than replacing working database routines.

`npm run build` creates `dist`; set NODE_ENV to production and run `npm run server` to serve the compiled app and public machine documents with SPA fallback. In PowerShell, set it using `$env:NODE_ENV='production'`. `npm run preview` previews frontend assets only; run the API separately when testing production output. Configure VITE_API_BASE_URL for a separate API host (the preview server does not proxy it).

## Environment and services

| Variable | Purpose |
| --- | --- |
| MONGODB_URI | Server-only replica-set/Atlas URI; configure database/network access |
| MONGOD_BIN | Optional installed mongod executable for the dedicated local db/dev:full launcher; not used by Atlas/production server |
| PORT / CLIENT_ORIGIN | Server port / comma-separated allowed browser origins |
| TRUSTED_PROXIES | Known proxy IPs/CIDRs only; blank leaves trust proxy disabled |
| GOOGLE_APPLICATION_CREDENTIALS | Absolute path to Firebase Admin credential file outside repo, or use hosting workload identity |
| FIREBASE_PROJECT_ID | Server Firebase project identifier |
| VITE_FIREBASE_API_KEY / AUTH_DOMAIN / PROJECT_ID | Public Firebase web app configuration (all names start VITE_FIREBASE_) |
| PUSHER_APP_ID / KEY / SECRET / CLUSTER | Private server Pusher configuration (all names start PUSHER_) |
| VITE_PUSHER_KEY / VITE_PUSHER_CLUSTER | Public Pusher browser configuration |
| VITE_API_BASE_URL | Empty for local Vite proxy/same-origin deployment; HTTPS API origin for separate hosting |

Enable Firebase Google sign-in and authorize localhost plus production frontend domains in Firebase. Firebase Admin verifies Bearer tokens and derives UID; client UID/role/hash cannot select identity. The browser obtains fresh ID tokens via the modular SDK; signout unmounts the chat session and disconnects its socket. Configure Pusher channels in the same cluster and use its private-channel server authorization endpoint. Credentials and service-account JSON remain outside Git; only public values use VITE_. The local `.env` and `task.md` are ignored.

No arbitrary forwarded IP header is trusted. When deploying behind an explicitly trusted reverse proxy, configure its actual IPs/CIDRs; otherwise the rate limit may intentionally group users behind the proxy. The read limiter is per observed IP per server process; multi-instance production needs a shared limit store to enforce a global window.

## HTTP and tool contracts

All paths below start with `/api/v2`.

| API / tool | Behavior and safety |
| --- | --- |
| GET /reels?page=1&limit=12&player=Himass&stage=Final | Validated, deterministic pagination; stable _id; 400 invalid queries; browser loads all pages before local derived filtering/pagination |
| PATCH /reels/:id/endorse; POST /reels/:id/signatures | Same authenticated transactional service; server SHA256(req.ip + UID), unique reel/voter signature, atomic $inc; 200 updated reel, 409 duplicate, 400 bad ID, 404 missing reel, 401 invalid identity; raw IP is not persisted |
| queryEvidenceTelemetry / GET /reels/:id/telemetry | Strict reelId; readOnlyHint true; measured sample statistics or explicit unavailable, units and provenance; schema FPS default is identified separately |
| compareBanTimeline / GET /reels/:id/timeline | Strict reelId; readOnlyHint true; normalized UTC source timestamps and signed delta if supplied; absent/invalid records have no verdict |
| draftCommunityAppeal / POST /appeal-drafts | Strict {reelId,verifiedData:{sourceUrl,fps,verticalRecoilDeg,syncOffsetMs}}; readOnlyHint false; native requestUserInteraction plus app-owned explicit approval before mutation; Firebase auth and server canonical-record comparison; private draft only, no public post/chat send |
| GET /rooms/:roomId/messages?limit=50&before=ISO_DATE&beforeId=OBJECT_ID | Authenticated bounded history, room-scoped and sorted by time/_id; use returned nextCursor pair to avoid losing tied timestamps; beforeId requires before |
| POST /rooms/:roomId/messages | Authenticated {text}, 1-2000 trimmed characters; verified UID/name and server role member; no route-level broadcast |
| POST /pusher/auth | Authenticated {socket_id,channel_name}; only allowed private room channels; 503 if realtime unconfigured |
| GET /health | Public process health/configuration indicator, no secrets; server starts listening after DB and indexes are ready |

The telemetry/timeline read endpoints share 100 requests per minute per IP, including human and autonomous reads, with 429/retry headers. JSON/Zod schemas reject unknown fields and malformed/oversized arguments. React renders chat text as escaped data; retrieved text cannot invoke tools or grant consent. `/llms.txt` describes actual machine contracts; `/robots.txt` is crawler advice and does not replace authentication.

Native API compatibility: the [current official draft](https://webmachinelearning.github.io/webmcp/) uses document.modelContext and abort-signal cleanup; the [older proposal](https://webmachinelearning.github.io/webmcp/docs/proposal.html) describes requestUserInteraction. Adapter prefers document, supports navigator, cleans partial registrations/remounts, and fails closed if the required mutation-consent API is absent. No unverified runtime package was installed. Local Chrome exposed neither interface; native success has not been claimed. Ordinary human controls remain usable.

## Data and demo

The [official PUBG notice](https://www.pubg.com/ja/news/11155) supplies publication date 2026-09-23 and context concerning the players; it supplies no exact UTC publication instant, handcam timing, recoil or measured FPS. This link and date-only precision are recorded in `hw1/src/caseSource.js` (checked 2026-12-11). No article/media is reproduced. Permission to redistribute gameplay media and attributable telemetry has not been established; media and measurement fields remain unavailable. The app makes no independent guilt/innocence judgment.

Synthetic seed records exercise both player filters and stages but cannot stage a verified-data draft. Source FPS and actual playback performance are distinct. HUD follows slide-code thresholds: >=59.4 NOMINAL, >=55 MARGINAL, otherwise DESYNC; missing measurement is UNAVAILABLE, including a schema default of 60 without fpsMeasured. Regional delta means recoil minus an available baseline in degrees for the same region; no baseline means unavailable. Video source import must include permission/source metadata; do not substitute unrelated media as case evidence.

With real credentials: sign in, inspect a persisted reel ID via GET /reels, open Copilot, inspect telemetry/timeline, and use a genuinely verified complete record to preview a draft. Cancel must create zero drafts; approve creates one private draft without a chat message. A synthetic/incomplete record is rejected. For petitions, endorse once then retry through the other alias; the count must stay unchanged on 409. For chat, open two authorized clients in the same room, post messages, switch one client to the other room, then sign out and verify socket cleanup.

Room IDs: community-appeal (Community Appeal Hub / #JusticeForHimassTanVuu) and hen-ho (Hen Ho Nhung Khong Yeu / Khiem & Huong Giang). Canonical channel is private-room-{roomId}; chat-message is the only message event. Message insert Change Stream is the sole fanout; returned messages/live/history merge by _id. Recovery uses bounded backoff, resume tokens and history-reconcile notifications rather than polling. The hook does not depend on messages; room change, signout and unmount unbind/unsubscribe/disconnect. Chat layout uses a 600px container query, synchronized aria-expanded/hidden state, focus handling, >=44px controls and high-contrast bubbles.

## Verification and remaining blockers

Executed on the final integrated application:

- `npm run build`: passed (upstream Zod comment-annotation warnings only).
- `npm run lint`: passed.
- `npm test -- --reporter=dot`: 52 tests passed in 21 files after deployment-origin preparation. HW1 20; HW2 18; HW3 14. Full-suite rerun includes compound-history-cursor and Render-origin regressions.
- Real isolated MongoDB replica-set tests: duplicate/concurrent endorsement invariants, rollback and aliases; 25 persisted chat messages yielded 25 unique correctly scoped insert events with Pusher transport mocked.
- Headless local Chrome at 390x844 with synthetic records: axe WCAG A/AA checks found zero violations in Reels, Copilot and unauthenticated Chat fallback; no horizontal overflow or uncaught page errors. No screenshots were taken.
- Registration/consent, lifecycle cleanup, room switching, stale fetch/history responses and 25-message stable socket-factory behavior are automated checks with mocked browser/Pusher boundaries, not real network socket counts.

At initial delivery, external checks were pending. The following follow-up measurements supersede the local Firebase/Pusher/socket/drawer/Lighthouse blockers, without implying production deployment:

- Supplied Pusher credentials returned HTTP 200. Firebase Admin credential access and Auth administration succeeded. The copied relative credential path was repaired locally to the existing matching service-account file outside this repo; no credential was copied into Git.
- Existing MongoDB 27017 is standalone. A separate installed MongoDB 8.3 replica set on 27021/database lab05_24520211_hw was started, indexes initialized, synthetic records seeded, Change Stream watching, and /health returned realtimeConfigured true.
- Two temporary Firebase users signed in through real Firebase custom-token exchange; the app server verified their real Firebase ID tokens. Invalid tokens returned 401. Google provider initialization returned 200 and localhost/127.0.0.1 are authorized domains. Human Google popup completion was not tested and is not implied by custom-token success.
- Eight simultaneous same-voter HTTP endorsements produced one 200 and seven 409 responses; cross-alias duplicate returned 409, a second authenticated voter succeeded, and the real Mongo counter was 2. A synthetic appeal draft was rejected with 422.
- Two isolated Chrome contexts received all 25 actual persisted messages through the real Pusher service and private-channel authorization (200), without refresh. After StrictMode settled each had one active Pusher WebSocket and zero new sockets across the 25 messages. Development StrictMode initially created two connections and cleaned one per tab; this is not reported as two active connections. Room switching closed the previous socket, isolated the other room, and signout left zero active Pusher sockets in both tabs.
- Real authenticated browser layout at container widths 599/600/601px produced 1/1/2 columns; drawer hidden/aria-expanded state matched. Authenticated axe WCAG A/AA checks found zero violations.
- Lighthouse 13.6.0 accessibility snapshot of authenticated local Chat scored 100, with no failed audits. Full-page screenshots and tracing were disabled; no screenshot or report file was generated. This is a local DOM accessibility snapshot, not a production navigation/performance measurement or proof of complete WCAG compliance.
- Temporary test users and their exact test messages/reel/signatures were removed; existing application data and the original MongoDB service were preserved. Production browser bundle check found neither the configured Pusher secret nor Firebase private key. Full existing suite remained 51/51, lint and build passed.

Remaining external gates: human Google popup completion, measured video 60fps/CLS, native WebMCP mutation and licensed source footage/full measured timeline. Missing source inputs are not represented as verified evidence.

Production completion, 2026-12-11: https://lab05-24520211-hw.onrender.com is live on Render Free/Singapore with MongoDB Atlas, Firebase and Pusher. Deploy dep-dce0v259fdbs73b5o3i0 runs application commit 3d94f7cdf27b3eb6b544fbbd9032689ca98a98d5. Firebase authorized domains includes the actual hostname. Admin credentials use the provider secret file; secrets remain outside Git. No mutation targeted ai-clinic and no paid service was created.

Actual deployed checks: health, root, reels, telemetry, timeline, llms.txt and robots.txt returned 200; unauthenticated history and invalid tokens returned 401. Genuine Firebase custom-token sessions exercised server ID-token verification (human Google popup remains untested). Eight parallel same-voter endorsements returned one 200/seven 409; cross-alias duplicate returned 409; a second voter brought the counter to two. Synthetic draft staging returned 422. Two isolated Chrome contexts received 25 persisted messages through actual Atlas Change Streams/Pusher; each held one active WebSocket, with zero new sockets during the 25 messages. Room switching isolated messages and closed the previous socket; signout left zero sockets. Container widths 599/600/601 yielded 1/1/2 columns with matching drawer aria/hidden state. Authenticated axe found zero WCAG A/AA violations; Lighthouse 13.6.0 authenticated Chat accessibility snapshot scored 100. This snapshot is not a navigation/performance score or complete WCAG proof. Screenshot/tracing artifacts were disabled, and no report file was created. Temporary users/test records were cleaned, leaving two permanent synthetic reels. Live JS/CSS contained neither the configured Pusher secret nor Firebase private key.

Deployment blueprint is `hw3/render.yaml`: one free-plan Node service builds React and serves Express at the same HTTPS origin. Build: `npm ci --include=dev && npm run build`; start: `npm run seed && npm run server`; Node 22; health `/health`; automatic deployment disabled. Repeatable seed preserves existing counters. MONGOMS_DISABLE_POSTINSTALL=1 avoids a test-only MongoDB binary download during hosting install. The final documentation/blueprint commit does not change deployed application code or automatically redeploy it.

Service: `srv-dce0s0tbedkc73amspc0`, [Render dashboard](https://dashboard.render.com/web/srv-dce0s0tbedkc73amspc0). Actual shared outbound CIDRs: `74.220.52.0/24` and `74.220.60.0/24`. Atlas connectivity and hosted transactions/Change Streams passed after the user completed configuration. GOOGLE_APPLICATION_CREDENTIALS points to /etc/secrets/firebase-admin.json; public VITE_* values are build-time configuration. Omit local PORT/MONGOD_BIN and use the Render external-origin fallback. Ignored .env.deploy holds the Render API key and production URI separately from local .env. No credentials are recorded here.

The audit records actual defects, exact corrections and verification, including optional telemetry validation, native registration cleanup, stream recovery, test readiness, Pusher initialization, deployment origins/environment and text encoding.

Tracked-file and all-history credential-pattern scan found no matches; local .env/task.md are untracked and ignored. This scan checks known patterns rather than proving absence of every possible secret. Final UTF-8 text scan found no mojibake markers.

## Actual homework commit ledger

Shared first commit: `872e1e9 docs: establish homework decomposition before implementation`. The final shared commit records this ledger/audit and is not counted as a homework implementation commit. Full hashes and diffs are available through the links below.

### HW1 - 12 implementation commits

| Commit | Message |
| --- | --- |
| [055c985](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/055c985) | chore(hw1): establish safe React and Express foundation |
| [f43dbff](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/f43dbff) | refactor(hw1): isolate pure state and stable dispatch contexts |
| [fe38de8](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/fe38de8) | feat(hw1): model numeric evidence metadata and provenance |
| [4781b5a](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/4781b5a) | feat(hw1): add repeatable explicitly synthetic fixtures |
| [8e37486](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/8e37486) | feat(hw1): validate paginated reel reads and safe async errors |
| [d2e6009](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/d2e6009) | feat(hw1): verify Firebase identity and modular Google sign in |
| [a88a413](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/a88a413) | feat(hw1): enforce unique transactional petition signatures |
| [ccec9aa](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/ccec9aa) | feat(hw1): load abortable reels and derive filter pagination |
| [2aa3d87](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/2aa3d87) | test(hw1): verify concurrent signatures and rollback on replica set |
| [434edde](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/434edde) | feat(hw1): snap vertical reels and guard visibility playback lifecycle |
| [819af76](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/819af76) | feat(hw1): present truthful telemetry and authoritative petition controls |
| [ba14cdb](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/ba14cdb) | test(hw1): integrate full workspace runtime and verify lifecycle contracts |

### HW2 - 12 implementation commits

| Commit | Message |
| --- | --- |
| [769c48b](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/769c48b) | feat(hw2): derive telemetry from recorded samples |
| [f9ffb62](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/f9ffb62) | feat(hw2): compare sourced UTC timeline records |
| [a26d188](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/a26d188) | feat(hw2): validate strict typed copilot tool inputs |
| [24fb724](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/24fb724) | feat(hw2): expose shared read APIs and native tool definitions |
| [8f8dfc7](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/8f8dfc7) | feat(hw2): enforce shared 100 per minute read limit |
| [63ec45c](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/63ec45c) | feat(hw2): stage private drafts from verified canonical records |
| [150846e](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/150846e) | feat(hw2): require native interaction and human approval before staging |
| [187cdb1](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/187cdb1) | feat(hw2): clean up native registrations across mounts and failures |
| [6566700](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/6566700) | feat(hw2): add escaped accessible human copilot and approval UI |
| [90d7d1a](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/90d7d1a) | docs(hw2): publish machine readable tools and crawler boundaries |
| [527dc1a](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/527dc1a) | test(hw2): verify consent lifecycle rate limits and canonical drafts |
| [7bb4eab](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/7bb4eab) | fix(hw2): route copilot to configured API host and distinguish measured FPS |

### HW3 - 13 implementation commits

| Commit | Message |
| --- | --- |
| [2c7242a](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/2c7242a) | feat(hw3): define isolated rooms and pure deduplicating reducer |
| [bd46c2c](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/bd46c2c) | feat(hw3): persist bounded room messages and compound history index |
| [9deabfa](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/9deabfa) | feat(hw3): integrate shared modular authenticated chat session |
| [562f2af](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/562f2af) | feat(hw3): protect bounded room history with verified tokens |
| [113c7aa](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/113c7aa) | feat(hw3): authorize private room channels and authenticated message writes |
| [9f5d3e0](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/9f5d3e0) | feat(hw3): fan out insert-only change events to scoped private channels |
| [34400a5](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/34400a5) | fix(hw3): recover single watcher with bounded backoff and shutdown |
| [2d593a7](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/2d593a7) | feat(hw3): reconcile abortable history with stable private room subscriptions |
| [dd34221](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/dd34221) | feat(hw3): build authenticated room navigation and escaped chat composer |
| [09601a8](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/09601a8) | feat(hw3): add accessible container-responsive room drawer and focus controls |
| [de193e9](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/de193e9) | test(hw3): verify guarded rooms stream recovery and 25-event lifecycle |
| [4b8edb9](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/4b8edb9) | chore(hw3): prepare deployment and verify real replica-set chat recovery |
| [50f34ee](https://github.com/hchaupanjcwtf06/24520211_ToHuyenChau_Lab05_HW/commit/50f34ee) | fix(hw3): preserve tied timestamps across compound history cursors |
