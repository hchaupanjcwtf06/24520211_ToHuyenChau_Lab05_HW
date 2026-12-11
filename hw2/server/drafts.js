import mongoose from 'mongoose';
import { draftSchema } from '../src/agent/schemas.js';
const draftModel = new mongoose.Schema({
  reelId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'EvidenceReel' },
  ownerUid: { type: String, required: true }, text: { type: String, required: true, maxlength: 4000 },
  status: { type: String, enum: ['staged'], default: 'staged' },
}, { timestamps: true });
export const AppealDraft = mongoose.models.AppealDraft ?? mongoose.model('AppealDraft', draftModel);
export function validateCanonicalDraft(input, reel) {
  const parsed = draftSchema.parse(input);
  const canonical = { sourceUrl: reel.provenance?.sourceUrl, fps: reel.fps, verticalRecoilDeg: reel.verticalRecoilDeg, syncOffsetMs: reel.syncOffsetMs };
  if (reel.provenance?.status !== 'verified' || Object.entries(canonical).some(([key, value]) => parsed.verifiedData[key] !== value)) {
    const error = new Error('Draft requires verified server records matching all supplied fields.');
    error.status = 422;
    throw error;
  }
  return `Please review evidence reel ${String(reel._id)}. Recorded FPS: ${canonical.fps}; vertical recoil: ${canonical.verticalRecoilDeg} degrees; sync offset: ${canonical.syncOffsetMs} ms. Source: ${canonical.sourceUrl}. This draft requests review and makes no verdict.`;
}
