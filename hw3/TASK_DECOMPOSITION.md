# HW3 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â Multi-room realtime chat

Source: supplied task.md section 4 (PDF unavailable pending user input). Update this file per implementation commit. Shared HW1 auth, HW2 tools; HW3 code stays in hw3. No screenshots.

- [x] 01 Two allowed rooms and pure deduplicating reducer (HW3-01).
- [x] 02 Validated message model, identity and indexes (HW3-02).
- [x] 03 Modular Google authentication UI/session integration (HW3-03).
- [x] 04 Bearer guard and scoped history API (HW3-04/05).
- [x] 05 Authenticated creation and private Pusher authorization (HW3-06/07).
- [x] 06 Scoped insert-only Change Stream fanout (HW3-08).
- [x] 07 Single-watcher recovery and shutdown (HW3-09).
- [x] 08 Stable realtime hook and history reconciliation (HW3-10/11).
- [x] 09 Accessible composer, message UI and consent actions (HW3-12/13).
- [x] 10 Container drawer, keyboard/focus and motion/contrast (HW3-14/15).
- [x] 11 Auth/isolation/recovery/socket lifecycle tests (HW3-16).
- [ ] 12 Production runtime/deployment config, final checks/docs/audit (HW3-17/18/19).

Acceptance: two isolated rooms, server-derived identity, protected history/write/private auth, Change Stream sole fanout on chat-message, one socket across messages with complete cleanup, 600px container query, 44px controls, contrast >=4.5:1. Actual 25-message WebSocket stress and Lighthouse >=95 require measurement; no invented score or deployment URL.

Blockers: Atlas/replica set, Firebase, Pusher, authorized hosting/test accounts pending. Deployment cannot be marked complete without real access and verification.
Implementation: history and message creation routes share the verified identity guard; channel authorization allows only the two private rooms.
Agent mutation contract: only HW2 three required tools; drafts remain staged and never auto-send chat. No prior sendSupportMessage exists to preserve.
Drawer uses native hidden state and synchronized aria-expanded; 600px container boundary, 44px controls, #161F30/#F8FAFC bubbles. Lighthouse and real 599/600/601px browser measurement remain pending.
Validation: npm.cmd test -- hw3/tests: 11 tests passed; npx.cmd eslint hw3: passed. These are schema checks, mocked HTTP persistence/Pusher streams and jsdom UI/hook lifecycle tests. Mock 25 events preserves one factory call; this is not a measured production WebSocket count.
