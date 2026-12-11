# HW2 - Evidence copilot

Final shared repository check: 51 tests passed in 21 files; ESLint and production build passed. Actual grouped commit hashes/messages and unresolved external checks are recorded in the single root README; actual defects are in the single root AI_FAILURE_AUDIT. This homework has 12 substantive implementation commits including the deployment-origin correction.

Supplied-configuration follow-up: actual Firebase-authenticated synthetic draft request was rejected with HTTP 422 by the canonical verification boundary. Existing 18 HW2 tests remain passing. Credentials are now available for local services; native browser consent, genuinely sourced complete metrics and deployment remain pending. Live-check temporary users/data were cleaned; no source verification or native success is inferred.

Source: supplied task.md section 3 (PDF unavailable pending user input). Update this file in every implementation commit. Reuse HW1 services; keep HW2 code in hw2. No screenshots.

- [x] 01 Telemetry read endpoint and pure metrics (HW2-01).
- [x] 02 UTC timeline comparison and unavailable records (HW2-02).
- [x] 03 Strict JSON/Zod schemas for exact three tools (HW2-03).
- [x] 04 Read-only telemetry/timeline registrations (HW2-04/05).
- [x] 05 Server enforced 100 requests/minute limiter (HW2-06).
- [x] 06 Canonical record validation and draft staging (HW2-07).
- [x] 07 Fail-closed explicit consent for mutation (HW2-08).
- [x] 08 Native registration lifecycle, cleanup and fallback (HW2-09).
- [x] 09 Injection boundaries and accessible human interface (HW2-10/11).
- [x] 10 llms.txt, robots.txt, actual tool contracts (HW2-12/13).
- [x] 11 Safety/lifecycle tests, final checks and demo documentation (HW2-14/15).

Acceptance: queryEvidenceTelemetry, compareBanTimeline, draftCommunityAppeal; strict inputSchema/runtime validation; readOnlyHint; no writes before explicit client.requestUserInteraction approval; same human/agent services; unsupported browsers remain usable; sources/unavailable data explicit. Native API support must be distinguished from mocked tests.

Blockers: real browser native support and verified sources pending. Credentials/data integrations must be reported honestly.

## Actual contract and verification

Implementation groups 01-11 consolidate the original fifteen tasks without dropping required functionality. Source PDF was not present at implementation time; supplied task.md is the available specification. Original source Exercises were not supplied.

| Tool/API | Behavior and safety |
| --- | --- |
| queryEvidenceTelemetry / GET reels/:id/telemetry | Read-only; measured sample statistics or explicit unavailable; provenance and units. |
| compareBanTimeline / GET reels/:id/timeline | Read-only; UTC source timestamps, signed millisecond difference, uncertainty and no verdict. |
| draftCommunityAppeal / POST appeal-drafts | Strict canonical verified fields; Firebase auth; private staging only; native interaction plus app-owned explicit approval before tool write. |

Both read routes share 100 requests/minute per server-observed IP, including human UI; retry headers accompany 429. Do not trust arbitrary forwarded IP headers. llms.txt and robots.txt are served through shared Vite publicDir hw2/public. Robots is advisory only.

Demo: open Copilot, copy an existing reel ID from feed/API, inspect telemetry and compare timeline. Synthetic/unverified inputs show provenance and cannot stage. With actual verified records and Firebase sign-in, preview payload, Cancel (zero writes), then Approve staging (one private draft, no chat message). Native browsers expose exact three tools; repeat pending/denied/approved checks through native agent UI. Ordinary controls work without native support.

Native API research (2026-12-11): current official draft https://webmachinelearning.github.io/webmcp/ and https://github.com/webmachinelearning/webmcp/blob/main/README.md use document.modelContext and registerTool(tool,{signal}); older proposal https://webmachinelearning.github.io/webmcp/docs/proposal.html describes requestUserInteraction. Adapter prefers document, supports legacy navigator, uses abort and optional unregisterTool. Mandatory requestUserInteraction is retained and mutation fails closed when absent. No runtime package was invented/installed. Current draft version drift means native mutation compatibility remains unverified, and tests with mocks are not native proof.

Executed: npm.cmd run test:hw2 - 16 tests in 5 files passed; npx.cmd eslint hw2 - passed; npm.cmd run build - passed (shared shell, final integrated build remains required). Tests cover schema boundaries, metrics, timezone normalization, canonical staging/auth, 100-limit/reset, read-only calls, pending/denied/missing/error consent, registration cleanup/remount/partial failure. External native browser, verified official records/media and real Firebase/Mongo staging integration are blocked by unavailable inputs/configuration. No screenshots or evidence reports generated.

Actual defect fixed during final safety task: partial native registration failure originally called only optional unregisterTool, leaving signal-based registrations alive on current API. Added internal lifetime AbortController aborted on cleanup; regression asserts registration signal aborted after failure. Initial shell checks hit PowerShell npm.ps1 execution restriction; rerun through npm.cmd succeeded. Initial ESM syntax check preceded root package creation; repeated checks after type:module succeeded. These are actual events, not fabricated failures.

## Integration correction (12th substantive HW2 commit)

Parent integration identified that api.js fetched only relative /api/v2 URLs, ignoring VITE_API_BASE_URL. This sent Copilot requests to the frontend host in the actual split-host Render blueprint. Corrected every Copilot endpoint through one normalized VITE_API_BASE_URL prefix, preserving relative development fallback; regression covers both hosts and all three requests including Bearer auth. Telemetry now returns explicit fpsMeasured/fpsBasis, keeping schema default FPS distinct from measured metadata without changing canonical draft numbers. ID and action controls are disabled while reads or confirmation are pending; concurrent human/agent confirmation attempts fail closed rather than replacing an outstanding approval dialog.

Actual verification: npm.cmd run test:hw2 — 18/18 passed across 6 files; npx.cmd eslint hw2 — passed. npm.cmd run build — passed with dependency annotation warnings (no build failure). Live split-host deployment remains blocked by external credentials/access and is not claimed verified. Root AI_FAILURE_AUDIT.md is maintained by parent with the actual before/after API origin defect.

Production follow-up: Production completion, 2026-12-11: https://lab05-24520211-hw.onrender.com is live on Render Free/Singapore with MongoDB Atlas, Firebase and Pusher. Deploy dep-dce0v259fdbs73b5o3i0 runs application commit 3d94f7cdf27b3eb6b544fbbd9032689ca98a98d5. Firebase authorized domains includes the actual hostname. Admin credentials use the provider secret file; secrets remain outside Git. No mutation targeted ai-clinic and no paid service was created.

Hosted telemetry/timeline, llms.txt and robots.txt returned 200. Authenticated synthetic-data draft staging returned 422, preserving the canonical-data gate. This supersedes earlier hosting/credential blockers; native WebMCP interaction and successful drafting from attributable complete real evidence remain unverified. Full final code suite: 52/52 with HW2 18/18; lint and build passed.
