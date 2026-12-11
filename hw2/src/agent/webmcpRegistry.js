import { readSchema, readInputSchema } from './schemas.js';
const result = data => ({ content: [{ type: 'text', text: JSON.stringify(data) }] });
export function readTools(api) {
  return [
    { name: 'queryEvidenceTelemetry', description: 'Read recorded reel telemetry and provenance; never infer missing measurements.', inputSchema: readInputSchema, annotations: { readOnlyHint: true },
      execute: async input => result(await api.telemetry(readSchema.parse(input).reelId)) },
    { name: 'compareBanTimeline', description: 'Read sourced UTC ban/handcam timestamp differences; no verdict of innocence or guilt.', inputSchema: readInputSchema, annotations: { readOnlyHint: true },
      execute: async input => result(await api.timeline(readSchema.parse(input).reelId)) },
  ];
}
