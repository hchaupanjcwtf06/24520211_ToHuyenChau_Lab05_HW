import { Router } from 'express';
import { readSchema } from '../src/agent/schemas.js';
import { telemetryFor } from './telemetry.js';
import { compareTimeline } from './timeline.js';
import { rateLimit } from 'express-rate-limit';

export function createCopilotRouter({ EvidenceReel, verifyFirebaseToken, readWindowMs = 60000 }) {
  const router = Router();
  router.locals = { EvidenceReel, verifyFirebaseToken };
  // All human and autonomous reads share a per-IP limit. Express proxy trust is disabled by default.
  router.use(['/reels/:id/telemetry', '/reels/:id/timeline'], rateLimit({
    windowMs: readWindowMs, limit: 100, standardHeaders: 'draft-8', legacyHeaders: false,
    message: { error: 'Read limit exceeded: 100 requests per minute per IP.' },
  }));
  async function getReel(req, res, next) {
    const input = readSchema.safeParse({ reelId: req.params.id });
    if (!input.success) return res.status(400).json({ error: 'Invalid reel ID' });
    const reel = await EvidenceReel.findById(input.data.reelId).lean();
    if (!reel) return res.status(404).json({ error: 'Reel not found' });
    req.reel = reel;
    next();
  }
  router.get('/reels/:id/telemetry', getReel, (req, res) => res.json(telemetryFor(req.reel)));
  router.get('/reels/:id/timeline', getReel, (req, res) => res.json(compareTimeline(req.reel)));
  return router;
}
