import { describe, it, expect } from 'vitest';
import { telemetryFor } from '../server/telemetry.js';
describe('telemetry', () => {
  it('does not invent samples from default FPS', () => {
    expect(telemetryFor({ _id: 'a', fps: 60 }).stability.available).toBe(false);
    expect(telemetryFor({ _id: 'a', fps: 60 })).toMatchObject({ fpsMeasured: false, fpsBasis: expect.stringContaining('not a measured FPS claim') });
    expect(telemetryFor({ _id: 'a', fps: 60, fpsMeasured: true }).fpsBasis).toBe('recorded measurement');
  });
  it('computes statistics from recorded samples only', () => {
    const result = telemetryFor({ _id: 'a', telemetrySamples: [{ timeMs: 0, fps: 58 }, { timeMs: 10, fps: 60 }] });
    expect(result.stability).toMatchObject({ meanFps: 59, standardDeviationFps: 1, sampleCount: 2 });
    expect(result.provenance.status).toBe('unverified');
  });
});
