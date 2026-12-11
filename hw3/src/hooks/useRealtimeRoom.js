import { useEffect, useRef, useState } from 'react';
import Pusher from 'pusher-js';
import { CHAT_EVENT, channelFor } from '../../shared/rooms.js';
export const apiBase = import.meta.env.VITE_API_BASE_URL || '';
export async function chatRequest(path, getToken, options = {}) {
  const token = await getToken();
  if (!token) throw new Error('Sign in to access chat.');
  const response = await fetch(`${apiBase}/api/v2${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...options.headers, Authorization: `Bearer ${token}` } });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || 'Chat request failed');
  return body;
}
export function useRealtimeRoom(roomId, dispatch, getToken, createPusher = (key, options) => new Pusher(key, options)) {
  const current = useRef({ getToken, createPusher });
  current.current = { getToken, createPusher };
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [realtimeError, setRealtimeError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    let controller;
    let socket;
    let channel;
    const load = async () => {
      controller?.abort();
      controller = new AbortController();
      try {
        const { messages } = await chatRequest(`/rooms/${roomId}/messages?limit=100`, current.current.getToken, { signal: controller.signal });
        if (active) { dispatch({ type: 'merge', roomId, messages }); setStatus('ready'); setError(''); }
      } catch (failure) { if (active && failure.name !== 'AbortError') { setError(failure.message); setStatus('error'); } }
    };
    setStatus('loading');
    setError('');
    setRealtimeError('');
    const key = import.meta.env.VITE_PUSHER_KEY;
    if (key && import.meta.env.VITE_PUSHER_CLUSTER) {
      try {
      socket = current.current.createPusher(key, {
        cluster: import.meta.env.VITE_PUSHER_CLUSTER,
        channelAuthorization: { customHandler: async ({ socketId, channelName }, callback) => {
          try {
            const auth = await chatRequest('/pusher/auth', current.current.getToken, { method: 'POST', body: JSON.stringify({ socket_id: socketId, channel_name: channelName }) });
            if (active) callback(null, auth);
          } catch (failure) { if (active) callback(failure, null); }
        } },
      });
      channel = socket.subscribe(channelFor(roomId));
      channel.bind(CHAT_EVENT, (message) => { if (active) dispatch({ type: 'merge', roomId, messages: [message] }); });
      channel.bind('pusher:subscription_succeeded', () => { if (active) void load(); });
      channel.bind('history-reconcile', () => { if (active) void load(); });
      channel.bind('pusher:subscription_error', () => { if (active) setRealtimeError('Realtime authorization failed. Retry or sign in again.'); });
      } catch {
        channel?.unbind_all(); socket?.unsubscribe(channelFor(roomId)); socket?.disconnect();
        channel = undefined; socket = undefined;
        setRealtimeError('Realtime connection failed. History remains available; retry to reconnect.');
      }
    }
    void load();
    return () => { active = false; controller?.abort(); channel?.unbind_all(); socket?.unsubscribe(channelFor(roomId)); socket?.disconnect(); };
  }, [roomId, dispatch, retry]);
  return { status, error: error || realtimeError, realtimeAvailable: Boolean(import.meta.env.VITE_PUSHER_KEY && import.meta.env.VITE_PUSHER_CLUSTER), retry: () => setRetry((value) => value + 1) };
}
