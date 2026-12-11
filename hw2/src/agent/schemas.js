import { z } from 'zod';
export const reelIdSchema = z.string().regex(/^[a-f\d]{24}$/i);
export const readSchema = z.object({ reelId: reelIdSchema }).strict();
export const verifiedDataSchema = z.object({
  sourceUrl: z.string().url().max(2048),
  fps: z.number().finite().min(0).max(1000),
  verticalRecoilDeg: z.number().finite().min(-360).max(360),
  syncOffsetMs: z.number().finite().min(-3600000).max(3600000),
}).strict();
export const draftSchema = z.object({ reelId: reelIdSchema, verifiedData: verifiedDataSchema }).strict();
const reelId = { type: 'string', pattern: '^[a-fA-F0-9]{24}$' };
export const readInputSchema = { type: 'object', properties: { reelId }, required: ['reelId'], additionalProperties: false };
export const draftInputSchema = {
  type: 'object', properties: { reelId, verifiedData: {
    type: 'object', properties: {
      sourceUrl: { type: 'string', format: 'uri', maxLength: 2048 },
      fps: { type: 'number', minimum: 0, maximum: 1000 },
      verticalRecoilDeg: { type: 'number', minimum: -360, maximum: 360 },
      syncOffsetMs: { type: 'number', minimum: -3600000, maximum: 3600000 },
    }, required: ['sourceUrl', 'fps', 'verticalRecoilDeg', 'syncOffsetMs'], additionalProperties: false,
  } }, required: ['reelId', 'verifiedData'], additionalProperties: false,
};
