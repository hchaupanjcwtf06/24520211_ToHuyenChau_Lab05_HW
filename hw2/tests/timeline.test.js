import { describe, it, expect } from 'vitest';
import { compareTimeline } from '../server/timeline.js';
describe('timeline', () => {
  it('normalizes explicit timezones', () => {
    expect(compareTimeline({ timeline: { banAt: '2026-09-23T12:00:00+07:00', handcamAt: '2026-09-23T05:01:00Z' } }).deltaMs).toBe(60000);
  });
  it('rejects missing, invalid and ambiguous dates', () => {
    for (const banAt of [null, 'badZ', '2026-09-23T12:00:00']) expect(compareTimeline({ timeline: { banAt } }).available).toBe(false);
  });
});
