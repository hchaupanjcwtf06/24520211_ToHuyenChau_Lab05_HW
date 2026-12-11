import { isRoom } from '../shared/rooms.js';
export const initialChatState = { activeRoom: 'community-appeal', byRoom: {} };
export function mergeMessages(existing = [], incoming = [], roomId) {
  const messages = new Map(existing.map((message) => [message._id, message]));
  for (const message of incoming) {
    if (message && typeof message._id === 'string' && message.roomId === roomId) messages.set(message._id, message);
  }
  return [...messages.values()].sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)) || a._id.localeCompare(b._id));
}
export function chatReducer(state, action) {
  if (!isRoom(action.roomId)) return state;
  if (action.type === 'select') return { ...state, activeRoom: action.roomId };
  if (action.type !== 'merge') return state;
  return { ...state, byRoom: { ...state.byRoom, [action.roomId]: mergeMessages(state.byRoom[action.roomId], action.messages, action.roomId) } };
}
