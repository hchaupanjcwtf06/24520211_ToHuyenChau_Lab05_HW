import { useReducer, useRef, useState } from 'react';
import ChatSession from './ChatSession.jsx';
import { chatReducer, initialChatState } from './chatReducer.js';
import { ROOMS } from '../shared/rooms.js';
import { chatRequest, useRealtimeRoom } from './hooks/useRealtimeRoom.js';
import './styles/ChatWorkspace.css';
function ActiveChat({ session }) {
  const [state, dispatch] = useReducer(chatReducer, initialChatState);
  const room = ROOMS.find((value) => value.id === state.activeRoom);
  const feed = useRealtimeRoom(room.id, dispatch, session.getToken);
  const [text, setText] = useState('');
  const [pending, setPending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(true);
  const drawerToggle = useRef(null);
  async function send(event) {
    event.preventDefault();
    if (!text.trim() || pending) return;
    const submittedRoom = room.id;
    const submittedText = text;
    setPending(true); setSendError('');
    try {
      const { message } = await chatRequest(`/rooms/${submittedRoom}/messages`, session.getToken, { method: 'POST', body: JSON.stringify({ text: submittedText }) });
      dispatch({ type: 'merge', roomId: submittedRoom, messages: [message] });
      setText((current) => current === submittedText ? '' : current);
    } catch (failure) { setSendError(failure.message); }
    finally { setPending(false); }
  }
  return <div className="chat-workspace-container"><div className="chat-workspace">
    <aside><button ref={drawerToggle} type="button" aria-expanded={drawerOpen} aria-controls="chat-room-drawer" onClick={() => setDrawerOpen((value) => !value)}>{drawerOpen ? 'Hide rooms' : 'Show rooms'}</button><nav id="chat-room-drawer" aria-label="Chat rooms" hidden={!drawerOpen}>{ROOMS.map((item) => <button type="button" key={item.id} aria-current={room.id === item.id ? 'page' : undefined} onClick={() => { dispatch({ type: 'select', roomId: item.id }); setText(''); setSendError(''); drawerToggle.current?.focus(); }}>{item.name}<small>{item.subtitle}</small></button>)}</nav></aside>
    <section aria-label={room.name}>
      <h2>{room.name}</h2><p>{room.subtitle}</p>
      {!feed.realtimeAvailable && <p role="status">Realtime service is not configured. History and manual refresh remain available.</p>}
      {feed.status === 'loading' && <p role="status">Loading messages...</p>}
      {feed.error && <p role="alert">{feed.error}</p>}
      <button type="button" onClick={feed.retry}>Refresh messages</button>
      <ol className="chat-messages" aria-live="polite" aria-relevant="additions" aria-label="Room messages">
        {(state.byRoom[room.id] || []).map((message) => <li key={message._id}><strong>{message.senderName}</strong> <time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleString()}</time><p>{message.text}</p></li>)}
      </ol>
      {feed.status === 'ready' && !state.byRoom[room.id]?.length && <p>No messages in this room yet.</p>}
      <form onSubmit={send}>
        <label htmlFor="chat-message">Message to {room.name}</label>
        <textarea id="chat-message" value={text} onChange={(event) => setText(event.target.value)} maxLength={2000} required rows={3} aria-describedby="chat-hint" />
        <p id="chat-hint">Maximum 2,000 characters. Your Google display name is shown with your message.</p>
        <button type="submit" disabled={pending || !text.trim()}>{pending ? 'Sending...' : 'Send message'}</button>
        {sendError && <p role="alert">{sendError}</p>}
      </form>
    </section>
  </div></div>;
}
export default function ChatWorkspace() {
  return <ChatSession>{(session) => <ActiveChat key={session.user.uid} session={session} />}</ChatSession>;
}
