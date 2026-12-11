import { Router } from 'express';
import { z } from 'zod';
import { channelFor, isRoom } from '../shared/rooms.js';
const roomSchema = z.string().refine(isRoom, 'Unknown room');
const historyQuery = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  before: z.string().datetime().optional(),
  beforeId: z.string().regex(/^[a-f\d]{24}$/i).optional(),
}).strict().refine((query) => !query.beforeId || Boolean(query.before), 'beforeId requires before');
export function serializeMessage(document) {
  const value = document.toObject ? document.toObject() : document;
  return { _id: String(value._id), roomId: value.roomId, senderUid: value.senderUid, senderName: value.senderName, role: value.role, text: value.text, createdAt: new Date(value.createdAt).toISOString() };
}
export function createChatRouter({ verifyFirebaseToken, Message, pusher }) {
  const router = Router();
  router.use(verifyFirebaseToken);
  router.get('/rooms/:roomId/messages', async (req, res) => {
    const room = roomSchema.safeParse(req.params.roomId);
    const query = historyQuery.safeParse(req.query);
    if (!room.success || !query.success) return res.status(400).json({ error: 'Invalid room or history parameters' });
    const filter = { roomId: room.data };
    if (query.data.before) {
      const before = new Date(query.data.before);
      if (query.data.beforeId) filter.$or = [
        { createdAt: { $lt: before } },
        { createdAt: before, _id: { $lt: query.data.beforeId } },
      ];
      else filter.createdAt = { $lt: before }; // Legacy timestamp-only requests remain exclusive.
    }
    const documents = await Message.find(filter).sort({ createdAt: -1, _id: -1 }).limit(query.data.limit + 1).lean();
    const hasMore = documents.length > query.data.limit;
    const page = documents.slice(0, query.data.limit);
    const oldest = page.at(-1);
    const nextCursor = hasMore && oldest ? { before: new Date(oldest.createdAt).toISOString(), beforeId: String(oldest._id) } : null;
    res.json({ messages: page.reverse().map(serializeMessage), hasMore, nextCursor });
  });
  router.post('/rooms/:roomId/messages', async (req, res) => {
    const room = roomSchema.safeParse(req.params.roomId);
    const body = z.object({ text: z.string().trim().min(1).max(2000) }).strict().safeParse(req.body);
    if (!room.success || !body.success) return res.status(400).json({ error: 'Invalid room or message' });
    const message = await Message.create({ roomId: room.data, text: body.data.text, senderUid: req.user.uid, senderName: String(req.user.name || 'Community member').slice(0, 120), role: 'member' });
    res.status(201).json({ message: serializeMessage(message) });
  });
  router.post('/pusher/auth', (req, res) => {
    const parsed = z.object({ socket_id: z.string().regex(/^\d+\.\d+$/), channel_name: z.string().max(100) }).strict().safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid channel request' });
    const roomId = parsed.data.channel_name.replace(/^private-room-/, '');
    if (!isRoom(roomId) || channelFor(roomId) !== parsed.data.channel_name) return res.status(403).json({ error: 'Room access denied' });
    if (!pusher) return res.status(503).json({ error: 'Realtime service is not configured' });
    res.json(pusher.authorizeChannel(parsed.data.socket_id, parsed.data.channel_name));
  });
  return router;
}
