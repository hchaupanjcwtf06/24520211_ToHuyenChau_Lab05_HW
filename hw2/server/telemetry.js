const number = value => typeof value === 'number' && Number.isFinite(value) ? value : null;

export function telemetryFor(reel) {
  const samples = (reel.telemetrySamples ?? []).map(sample => ({
    timeMs: number(sample.timestampMs ?? sample.timeMs), fps: number(sample.fps),
    frameDeltaMs: number(sample.frameDeltaMs),
  })).filter(sample => sample.timeMs !== null);
  const measured = samples.map(sample => sample.fps).filter(value => value !== null);
  const mean = measured.length ? measured.reduce((a, b) => a + b, 0) / measured.length : null;
  return {
    reelId: String(reel._id), fps: number(reel.fps), fpsMeasured: reel.fpsMeasured === true,
    fpsBasis: reel.fpsMeasured === true ? 'recorded measurement' : 'schema default or unverified metadata; not a measured FPS claim',
    verticalRecoilDeg: number(reel.verticalRecoilDeg), syncOffsetMs: number(reel.syncOffsetMs),
    stability: mean === null ? { available: false, reason: 'No measured FPS samples' } : {
      available: true, sampleCount: measured.length, meanFps: mean,
      standardDeviationFps: Math.sqrt(measured.reduce((sum, value) => sum + (value - mean) ** 2, 0) / measured.length),
      minFps: Math.min(...measured), maxFps: Math.max(...measured),
    },
    samples, units: { fps: 'frames/second', verticalRecoilDeg: 'degrees', syncOffsetMs: 'milliseconds', timeMs: 'milliseconds', frameDeltaMs: 'milliseconds' },
    provenance: reel.provenance ?? { status: 'unverified' },
    notice: 'Schema FPS defaults are not measured stability. Synthetic records are not official evidence.',
  };
}
