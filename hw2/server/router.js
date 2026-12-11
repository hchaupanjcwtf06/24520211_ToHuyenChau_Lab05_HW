import { Router } from 'express';
import { readSchema } from '../src/agent/schemas.js';
import { telemetryFor } from './telemetry.js';
import { compareTimeline } from './timeline.js';

export function createCopilotRouter({ EvidenceReel, verifyFirebaseToken }) {
  const router = Router();
  router.locals = { EvidenceReel, verifyFirebaseToken };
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
