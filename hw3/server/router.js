import { Router } from 'express';
import { z } from 'zod';
import { isRoom } from '../shared/rooms.js';
const roomSchema = z.string().refine(isRoom, 'Unknown room');
const historyQuery = z.object({ limit: z.coerce.number().int().min(1).max(100).default(50), before: z.string().datetime().optional() }).strict();
export function serializeMessage(document) {
  const value = document.toObject ? document.toObject() : document;
  return { _id: String(value._id), roomId: value.roomId, senderUid: value.senderUid, senderName: value.senderName, role: value.role, text: value.text, createdAt: new Date(value.createdAt).toISOString() };
}
export function createChatRouter({ verifyFirebaseToken, Message }) {
  const router = Router();
  router.use(verifyFirebaseToken);
  router.get('/rooms/:roomId/messages', async (req, res) => {
    const room = roomSchema.safeParse(req.params.roomId);
    const query = historyQuery.safeParse(req.query);
    if (!room.success || !query.success) return res.status(400).json({ error: 'Invalid room or history parameters' });
    const filter = { roomId: room.data };
    if (query.data.before) filter.createdAt = { $lt: new Date(query.data.before) };
    const documents = await Message.find(filter).sort({ createdAt: -1, _id: -1 }).limit(query.data.limit).lean();
    res.json({ messages: documents.reverse().map(serializeMessage), hasMore: documents.length === query.data.limit });
  });
  return router;
}
