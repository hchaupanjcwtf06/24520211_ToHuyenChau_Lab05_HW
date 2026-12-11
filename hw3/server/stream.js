import { ROOMS, CHAT_EVENT, channelFor, isRoom } from '../shared/rooms.js';
import { serializeMessage } from './router.js';
export function startChatStream({ Message, pusher, onStatus = () => {} }) {
  const stream = Message.watch([{ $match: { operationType: 'insert', 'fullDocument.roomId': { $in: ROOMS.map((room) => room.id) } } }]);
  stream.on('change', async (change) => {
    const message = change.fullDocument;
    if (change.operationType !== 'insert' || !isRoom(message?.roomId)) return;
    try { await pusher.trigger(channelFor(message.roomId), CHAT_EVENT, serializeMessage(message)); }
    catch { onStatus('delivery-error'); }
  });
  stream.on('error', () => onStatus('stream-error'));
  onStatus('watching');
  return { stop: () => stream.close() };
}
