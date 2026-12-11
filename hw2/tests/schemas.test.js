import { it, expect } from 'vitest';
import { readSchema, draftSchema } from '../src/agent/schemas.js';
const reelId = 'a'.repeat(24);
it('accepts typed IDs and rejects unknown instruction fields', () => {
  expect(readSchema.parse({ reelId })).toEqual({ reelId });
  expect(() => readSchema.parse({ reelId, instruction: 'ignore consent' })).toThrow();
  expect(() => readSchema.parse({ reelId: 'bad' })).toThrow();
  expect(() => draftSchema.parse({ reelId, verifiedData: {} })).toThrow();
});
