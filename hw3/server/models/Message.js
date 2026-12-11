import mongoose from 'mongoose';
import { ROOMS } from '../../shared/rooms.js';
const messageSchema = new mongoose.Schema({
  roomId: { type: String, enum: ROOMS.map((room) => room.id), required: true },
  senderUid: { type: String, required: true, maxlength: 128 },
  senderName: { type: String, required: true, maxlength: 120 },
  role: { type: String, enum: ['member'], default: 'member', required: true },
  text: { type: String, trim: true, required: true, minlength: 1, maxlength: 2000 },
}, { timestamps: true, strict: 'throw' });
messageSchema.index({ roomId: 1, createdAt: -1, _id: -1 });
export default mongoose.models.Message || mongoose.model('Message', messageSchema);
