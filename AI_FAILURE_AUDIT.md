# AI failure audit

Tracks actual implementation defects only. Environment limitations and unavailable external checks are not passing results. Each defect entry records prompt, broken code, cause, corrected diff and verification. No application defect observed at initialization; entries are added when discovered.

## HW1 optional telemetry validation

Prompt: implement numeric telemetry while displaying missing data as unavailable. Broken snippet: `const optionalNumber = {type:Number,validate:finite,default:null}` with `Number.isFinite` rejected its own null defaults. Root cause: required-number validator reused for optional measurements. Exact correction: `validate:finite` → `validate:{validator:v=>v===null||Number.isFinite(v),message:'Must be finite or unavailable'}` on optionalNumber only. Initial replica-set integration run failed four tests before any endorsement was executed; regression now validates an ordinary reel with absent telemetry. Verification rerun recorded below when completed.
Verification: replica-set integration plus schema regression: 5/5 passed (MongoDB 7.0.14, isolated lab05_test database).

## HW2 registration lifetime

Prompt: manage native registration lifecycle and partial failure. Broken snippet: `function cleanup(){for(const name of registered.splice(0)) context.unregisterTool?.(name)}` plus `await context.registerTool(tool,{signal})`. Cause: the current document API removes registrations through AbortSignal, while unregisterTool is optional. Corrected diff: add `const lifetime = new AbortController()`; add `lifetime.abort()` in cleanup; change `{signal}` to `{signal:lifetime.signal}` in registerTool. Regression asserts the signal aborts when the second registration fails; HW2 safety tests passed. Mock registration tests are not proof of native browser support.

## HW2 modal focus

Prompt: explicit accessible human approval. Broken snippet: `<dialog open>`; cause: opening this way omits native modal focus containment. Corrected to a ref with `element.showModal()`, an Escape cancel handler, and prior-focus restoration. Native modal accessibility has not been independently scored.

## HW3 recovery reconciliation

Prompt: recover the controlled MongoDB watcher. Broken transition: `current.on('close', () => { void recover(current); }); report('watching');` reopened a fresh stream without notifying connected clients of potentially missed events. Added `if(failures>0){void pusher.trigger(ROOMS.map(room=>channelFor(room.id)), 'history-reconcile', {}).catch(()=>recover(current));}` and a browser history-reconcile binding to reload persisted history. Recovery regression passed; external Pusher delivery remains unverified.

## HW3 test stream readiness

Prompt: test 25 persisted messages through a real Change Stream. Broken test: `const ready=Message.watch(); await ready.tryNext();` failed with `ready.tryNext is not a function` on Mongoose's wrapper. Replaced with MongoDB client `monitorCommands:true` and an aggregate `commandSucceeded` barrier before inserts. Real local replica-set test passed: 25 persisted IDs emitted exactly once to their rooms, with Pusher transport mocked.

## HW3 client initialization

Prompt: preserve manual chat/history when realtime is unavailable. Broken flow instantiated Pusher outside a try/catch; invalid configuration could throw and crash the chat. Corrected initialization uses try/catch, disconnects partially created sockets, and stores a separate realtimeError that a successful history request cannot erase. Regression passes for failed initialization with successful history loading.

## Shared deployment origin and environment

Prompt: prepare the integrated app for separate frontend/API hosting. Broken fetch forms: `fetch('/api/v2...')` and ``fetch(`/api/v2${path}`,options)`` ignored VITE_API_BASE_URL; chat alone used it. Corrected reels, petition and copilot fetches prefix the configured origin, trimming trailing slashes. Copilot API-origin/auth regression passed. Original server script `node hw1/server/index.js` did not read the requested .env; corrected to `node --env-file-if-exists=.env hw1/server/index.js`. Hosting injected environment still works.

## Windows text encoding

Prompt: incrementally update task decomposition. Broken shell pattern: `Get-Content file -Raw` followed by UTF-8 writes interpreted existing UTF-8 punctuation as Windows code page text repeatedly. Corrected corrupted headings/status text and used explicit UTF-8 reads or Node fs UTF-8 operations. Final text scan checks mojibake markers; no fabricated application failures are recorded.

Reviewed prohibited patterns: socket effects depend on room/dispatch/retry, not messages; Firebase uses modular SDK; Mongoose uses promises; no react-ticker/MUI v4; every registered mutating tool requires native interaction plus app-owned approval and server validation. Missing external measurements remain blockers, not passes.

## Source-link edit verification

Prompt: add attributable official publication context without inventing timestamps. An inline shell `node -e` edit used nested HTML quotes incorrectly, failed with Invalid string escape, and left the new `caseSource` import unused; ESLint correctly failed. Correction: perform the literal UTF-8 edit in a separate Node script and insert `<a href={caseSource.url} target="_blank" rel="noreferrer">official PUBG notice ({caseSource.publicationDate})</a>`. Subsequent ESLint and production build passed; Chrome/axe recheck passed with the source link present.

## HW3 equal-timestamp pagination

Prompt: implement bounded deterministic room history. Broken snippet: `if (query.data.before) filter.createdAt = { $lt: new Date(query.data.before) };` skips remaining documents with the same millisecond timestamp as the last page. Correction: accept/validate beforeId with before, filter with `createdAt < before OR (createdAt == before AND _id < beforeId)`, fetch limit+1 for accurate hasMore, and return nextCursor containing the last page's timestamp/ID. Legacy before-only behavior remains documented; complete traversal uses the returned pair. Real replica-set regression traverses seven same-timestamp messages in pages of two without gaps, duplicates or room leaks. Final verification result is recorded in README.

The new fixture initially spread `values[0]` after MongoDB insertMany had added an _id to it, causing a real E11000 test failure when inserting the other-room record. Replaced the spread with a fresh explicit document without _id. HW3 14/14 and final full suite 51/51 passed; ESLint and production build passed. This fixture failure was not a production duplicate-message defect.

## Supplied configuration compatibility (environment, not an invented AI defect)

The copied environment referenced a relative Firebase Admin file unavailable in the HW directory and standalone MongoDB on 27017 while requesting replica set rs0. Located an existing matching credential outside the repo and repaired only the ignored .env path. Adapted the user's existing Exercise 3 replica-set/development launcher for dedicated loopback port 27021, replica set lab05hw and a separate HW database; the system standalone service and its data were not altered. Added ignored .local-data persistence and db/dev:full scripts. Actual services and browser integration checks passed as described in README. No credentials are recorded here.

## Live harness signing and StrictMode assumptions

Prompt: verify real authenticated clients without impersonating existing users. Test-only `initializeApp({credential:applicationDefault()})` followed by `createCustomToken()` attempted remote IAM signing and failed because IAM Credentials API was disabled. This does not break production verifyIdToken. Corrected the temporary harness to `initializeApp({credential:cert(JSON.parse(fs.readFileSync(process.env.GOOGLE_APPLICATION_CREDENTIALS,'utf8')))})`, using the supplied existing local key without changing IAM settings. Temporary synthetic users were cleaned on failure as well as success. Real custom-token exchange and server Firebase ID-token verification then succeeded; Google popup completion remains separate.

The live WebSocket assertion originally required `s.active.size===1 && s.created===1`. It failed because React development StrictMode created two sockets and closed the initial one, leaving exactly one active. Corrected the test to assert one active socket after settling, capture creation baseline, then assert zero additional creations across 25 real messages. Room-switch cleanup compares closed-count delta to its previous baseline. Final actual result: one active socket per tab, no message-driven reconnects, zero sockets after signout. No app lifecycle change or removal of StrictMode was used to hide a leak.

## Render deployment readiness

Prompt: deploy the integrated app. The initial two-service blueprint installed only `npm ci` for the API and duplicated the static host; it was a prepared configuration, never a successful deployment. Consolidated to one Node service with `npm ci --include=dev && npm run build`, Express production static serving and the same HTTPS origin. This reduces cross-host configuration; it is a deployment choice, not a fabricated runtime failure. Added the documented Render external-origin fallback and a focused CORS regression (allowed actual origin, no grant to unrelated origin). Existing local credential paths are not uploaded verbatim: the Admin key uses a provider secret file; cloud Mongo URI and Render API credential are requested separately. No deployment or production test is reported passed before those external operations succeed.

Operational follow-up (not a fabricated AI defect): user explicitly asked to create the Free Lab05 service before Atlas allowlisting and to preserve ai-clinic. Render API created the new Singapore Free service and returned its actual outbound CIDRs; ai-clinic metadata was unchanged and no mutation request targeted it. A local URI/password-placeholder URI was not submitted as working production database configuration. App readiness remains pending Atlas and a completed connection string; the assigned URL and initial build are not reported as a successful deployment. Credentials remained in ignored files/provider secret storage, never this audit.

## Actual production completion

Production completion, 2026-12-11: https://lab05-24520211-hw.onrender.com is live on Render Free/Singapore with MongoDB Atlas, Firebase and Pusher. Deploy dep-dce0v259fdbs73b5o3i0 runs application commit 3d94f7cdf27b3eb6b544fbbd9032689ca98a98d5. Firebase authorized domains includes the actual hostname. Admin credentials use the provider secret file; secrets remain outside Git. No mutation targeted ai-clinic and no paid service was created.

Actual deployed checks: health, root, reels, telemetry, timeline, llms.txt and robots.txt returned 200; unauthenticated history and invalid tokens returned 401. Genuine Firebase custom-token sessions exercised server ID-token verification (human Google popup remains untested). Eight parallel same-voter endorsements returned one 200/seven 409; cross-alias duplicate returned 409; a second voter brought the counter to two. Synthetic draft staging returned 422. Two isolated Chrome contexts received 25 persisted messages through actual Atlas Change Streams/Pusher; each held one active WebSocket, with zero new sockets during the 25 messages. Room switching isolated messages and closed the previous socket; signout left zero sockets. Container widths 599/600/601 yielded 1/1/2 columns with matching drawer aria/hidden state. Authenticated axe found zero WCAG A/AA violations; Lighthouse 13.6.0 authenticated Chat accessibility snapshot scored 100. This snapshot is not a navigation/performance score or complete WCAG proof. Screenshot/tracing artifacts were disabled, and no report file was created. Temporary users/test records were cleaned, leaving two permanent synthetic reels. Live JS/CSS contained neither the configured Pusher secret nor Firebase private key.

The earlier pending Atlas/provisioning status is historical and is superseded by these checks. Final source verification before deployment: 52 tests in 21 files, lint and build passed. A production asset-scan command initially failed from nested PowerShell/inline JavaScript quoting; moved it to a literal ignored .work script and reran successfully. This was a verification-command failure, not a deployed application defect. No screenshot/evidence report, fabricated Google popup result, paid service or unrelated service modification was introduced.
