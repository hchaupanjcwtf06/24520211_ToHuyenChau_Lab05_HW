import { ROOMS, CHAT_EVENT, channelFor, isRoom } from '../shared/rooms.js';
import { serializeMessage } from './router.js';
export function startChatStream({ Message, pusher, onStatus = () => {}, retryMs = 1000, maxRetryMs = 30000 }) {
  let stream, timer, stopped = false, resumeToken, failures = 0, queue = Promise.resolve();
  const report = (status) => { try { onStatus(status); } catch { /* A status observer must not interrupt recovery. */ } };
  async function recover(current) {
    if (stopped || current !== stream) return;
    stream = undefined;
    current?.removeAllListeners();
    try { await current?.close(); } catch { /* Retry after a failed close too. */ }
    if (stopped) return;
    report('recovering: history reconciliation required');
    const delay = Math.min(maxRetryMs, retryMs * 2 ** Math.min(failures++, 10));
    timer = setTimeout(open, delay);
    timer.unref?.();
  }
  function open() {
    if (stopped || stream) return;
    try {
      const current = Message.watch([{ $match: { operationType: 'insert', 'fullDocument.roomId': { $in: ROOMS.map((room) => room.id) } } }], resumeToken ? { resumeAfter: resumeToken } : {});
      stream = current;
      current.on('change', (change) => {
        queue = queue.then(async () => {
          if (stopped || current !== stream) return;
          const message = change.fullDocument;
          if (change.operationType !== 'insert' || !isRoom(message?.roomId)) return;
          await pusher.trigger(channelFor(message.roomId), CHAT_EVENT, serializeMessage(message));
          resumeToken = change._id;
          failures = 0;
        }).catch(() => recover(current));
      });
      current.on('error', (error) => {
        // MongoDB history loss requires a fresh watch plus client history reload.
        if ([260, 280, 286].includes(error?.code)) resumeToken = undefined;
        void recover(current);
      });
      current.on('close', () => { void recover(current); });
      if (failures > 0) {
        // A fresh stream cannot replay events before its creation. Ask connected
        // clients to merge persisted history after any watcher recovery.
        void pusher.trigger(ROOMS.map((room) => channelFor(room.id)), 'history-reconcile', {})
          .catch(() => recover(current));
      }
      report('watching');
    } catch { void recover(stream); }
  }
  open();
  return { async stop() {
    stopped = true;
    clearTimeout(timer);
    const current = stream;
    stream = undefined;
    current?.removeAllListeners();
    await current?.close();
    await queue;
    report('stopped');
  } };
}
