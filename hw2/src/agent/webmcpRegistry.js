import { readSchema, readInputSchema, draftSchema, draftInputSchema } from './schemas.js';
const result = data => ({ content: [{ type: 'text', text: JSON.stringify(data) }] });
export function readTools(api) {
  return [
    { name: 'queryEvidenceTelemetry', description: 'Read recorded reel telemetry and provenance; never infer missing measurements.', inputSchema: readInputSchema, annotations: { readOnlyHint: true },
      execute: async input => result(await api.telemetry(readSchema.parse(input).reelId)) },
    { name: 'compareBanTimeline', description: 'Read sourced UTC ban/handcam timestamp differences; no verdict of innocence or guilt.', inputSchema: readInputSchema, annotations: { readOnlyHint: true },
      execute: async input => result(await api.timeline(readSchema.parse(input).reelId)) },
  ];
}
export function draftTool(api, confirmHuman) {
  return {
    name: 'draftCommunityAppeal', description: 'Stage a private review draft from verified source data. Requires explicit human approval; never sends a chat message.',
    inputSchema: draftInputSchema, annotations: { readOnlyHint: false },
    async execute(input, client) {
      const parsed = draftSchema.parse(input);
      if (typeof client?.requestUserInteraction !== 'function') throw new Error('Native requestUserInteraction unavailable; use human controls.');
      // The native interaction callback displays an app-owned human confirmation. No agent-controlled boolean grants approval.
      let approved = false;
      await client.requestUserInteraction(async () => {
        approved = await confirmHuman({ ...parsed, description: 'Stage one private appeal draft. This will not publish or send a message.' }) === true;
      });
      if (!approved) throw new Error('Draft cancelled: explicit user approval required.');
      return result(await api.stage(parsed));
    },
  };
}
