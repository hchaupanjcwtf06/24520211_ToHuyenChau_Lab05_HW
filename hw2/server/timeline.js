function utc(value) {
  if (value instanceof Date) value = value.toISOString();
  if (!value || !/(Z|[+-]\d{2}:\d{2})$/i.test(String(value))) return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? { iso: new Date(ms).toISOString(), ms } : null;
}
export function compareTimeline(reel) {
  const record = reel.timeline ?? {};
  const ban = utc(record.banAt), handcam = utc(record.handcamAt);
  const available = Boolean(ban && handcam);
  return {
    reelId: String(reel._id), available,
    banAtUtc: ban?.iso ?? null, handcamAtUtc: handcam?.iso ?? null,
    deltaMs: available ? handcam.ms - ban.ms : null,
    uncertaintyMs: typeof record.uncertaintyMs === 'number' ? record.uncertaintyMs : null,
    sourceUrl: record.sourceUrl ?? null, provenance: reel.provenance ?? { status: 'unverified' },
    explanation: available ? 'deltaMs = handcam timestamp minus ban timestamp; this is not a verdict.' : 'Missing or invalid timezone-qualified source timestamps. No timeline conclusion available.',
  };
}
