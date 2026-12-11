import { afterEach, it, expect, vi } from 'vitest';
import { createCopilotApi } from '../src/api.js';
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
it('uses configured API origin for every copilot endpoint and strips trailing slashes', async () => {
  vi.stubEnv('VITE_API_BASE_URL', 'https://backend.example.org///');
  const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
  vi.stubGlobal('fetch', fetch);
  const api = createCopilotApi(async () => 'token');
  await api.telemetry('id'); await api.timeline('id'); await api.stage({ reelId: 'id' });
  expect(fetch.mock.calls.map(([url]) => url)).toEqual([
    'https://backend.example.org/api/v2/reels/id/telemetry',
    'https://backend.example.org/api/v2/reels/id/timeline',
    'https://backend.example.org/api/v2/appeal-drafts',
  ]);
  expect(fetch.mock.calls[2][1].headers.Authorization).toBe('Bearer token');
});
it('retains relative API routes when no origin is configured', async () => {
  vi.stubEnv('VITE_API_BASE_URL', '');
  const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
  vi.stubGlobal('fetch', fetch);
  await createCopilotApi().telemetry('id');
  expect(fetch).toHaveBeenCalledWith('/api/v2/reels/id/telemetry', {});
});
