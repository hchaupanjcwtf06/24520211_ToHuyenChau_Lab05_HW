import express from 'express';
import request from 'supertest';
import { describe, it, expect, vi } from 'vitest';
import { createCopilotRouter } from '../server/router.js';
const reelId = 'a'.repeat(24);
const record = { _id: reelId, fps: 60, verticalRecoilDeg: 2, syncOffsetMs: 0, provenance: { status: 'verified', sourceUrl: 'https://example.org/source' } };
function setup(reel = record, options = {}) {
  const Draft = { create: vi.fn().mockResolvedValue({ _id: 'draft' }) };
  const app = express(); app.use(express.json());
  app.use('/api/v2', createCopilotRouter({ EvidenceReel: { findById: () => ({ lean: async () => reel }) }, Draft,
    verifyFirebaseToken: (req, res, next) => { if (req.headers.authorization !== 'Bearer test') return res.status(401).json({ error: 'Unauthorized' }); req.user = { uid: 'verified-user' }; next(); }, ...options }));
  return { app, Draft };
}
describe('copilot API', () => {
  it('validates read IDs and missing records', async () => {
    expect((await request(setup().app).get('/api/v2/reels/bad/telemetry')).status).toBe(400);
    expect((await request(setup(null).app).get(`/api/v2/reels/${reelId}/timeline`)).status).toBe(404);
    expect((await request(setup().app).get(`/api/v2/reels/${reelId}/telemetry`)).body.stability.available).toBe(false);
  });
  it('allows 100 shared reads, denies next, then resets', async () => {
    const { app } = setup(record, { readWindowMs: 1000 });
    for (let i = 0; i < 100; i++) expect((await request(app).get(`/api/v2/reels/${reelId}/${i % 2 ? 'timeline' : 'telemetry'}`)).status).toBe(200);
    const limited = await request(app).get(`/api/v2/reels/${reelId}/telemetry`);
    expect(limited.status).toBe(429); expect(limited.headers['retry-after']).toBeDefined();
    await new Promise(resolve => setTimeout(resolve, 1050));
    expect((await request(app).get(`/api/v2/reels/${reelId}/telemetry`)).status).toBe(200);
  });
  it('requires auth, rejects invented data and only stages canonical verified records', async () => {
    const { app, Draft } = setup();
    const input = { reelId, verifiedData: { sourceUrl: record.provenance.sourceUrl, fps: 60, verticalRecoilDeg: 2, syncOffsetMs: 0 } };
    expect((await request(app).post('/api/v2/appeal-drafts').send(input)).status).toBe(401);
    expect((await request(app).post('/api/v2/appeal-drafts').set('Authorization', 'Bearer test').send({ ...input, verifiedData: { ...input.verifiedData, fps: 61 } })).status).toBe(422);
    expect(Draft.create).not.toHaveBeenCalled();
    expect((await request(app).post('/api/v2/appeal-drafts').set('Authorization', 'Bearer test').send(input)).status).toBe(201);
    expect(Draft.create).toHaveBeenCalledOnce();
    expect(Draft.create.mock.calls[0][0]).toMatchObject({ ownerUid: 'verified-user', status: 'staged' });
  });
  it('refuses synthetic source data', async () => {
    const { app, Draft } = setup({ ...record, provenance: { ...record.provenance, status: 'synthetic' } });
    expect((await request(app).post('/api/v2/appeal-drafts').set('Authorization', 'Bearer test').send({ reelId, verifiedData: { sourceUrl: record.provenance.sourceUrl, fps: 60, verticalRecoilDeg: 2, syncOffsetMs: 0 } })).status).toBe(422);
    expect(Draft.create).not.toHaveBeenCalled();
  });
});
