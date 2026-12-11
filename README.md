# Lab 05 — Homework

One repository and integrated React 19 / Express 5 application: `hw1` reels and petitions, `hw2` evidence copilot, `hw3` multi-room chat. Source specification: local untracked `task.md`; original PDF and completed Exercises source have been requested.

Setup: Node 22.12+; `npm ci`; copy `.env.example` to `.env`, configure real services, then run `node --env-file=.env hw1/server/index.js` and `npm run dev` in separate terminals. Vite reads public `VITE_*` values from `.env`; private keys belong only to server environment. Never commit credentials. Final setup and verification details will be updated as implementation progresses.
