// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { useReducer } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { chatReducer, initialChatState } from '../src/chatReducer.js';
import { useRealtimeRoom } from '../src/hooks/useRealtimeRoom.js';
afterEach(()=>{cleanup();vi.unstubAllEnvs();vi.unstubAllGlobals();});
describe('room subscription lifecycle (mock Pusher, not a real socket measurement)',()=>{
 it('preserves history and reports invalid realtime initialization without crashing',async()=>{
  vi.stubEnv('VITE_PUSHER_KEY','test');vi.stubEnv('VITE_PUSHER_CLUSTER','ap1');
  vi.stubGlobal('fetch',vi.fn(async()=>({ok:true,json:async()=>({messages:[]})})));
  const hook=renderHook(()=>useRealtimeRoom('community-appeal',vi.fn(),async()=>'token',()=>{throw new Error('Invalid configuration');}));
  await waitFor(()=>expect(hook.result.current.status).toBe('ready'));
  expect(hook.result.current.error).toContain('Realtime connection failed');
 });
 it('keeps one connection across 25 events, merges racing history and tears down old rooms',async()=>{
  vi.stubEnv('VITE_PUSHER_KEY','test-key'); vi.stubEnv('VITE_PUSHER_CLUSTER','ap1');
  let resolveHistory;
  const pending = new Promise((resolve)=>{resolveHistory=resolve;});
  vi.stubGlobal('fetch',vi.fn(()=>pending));
  const channels=[]; const sockets=[];
  const factory=vi.fn(()=>{
   const handlers={}; const channel={bind:vi.fn((name,callback)=>{handlers[name]=callback;}),unbind_all:vi.fn(),handlers};
   const socket={subscribe:vi.fn(()=>channel),unsubscribe:vi.fn(),disconnect:vi.fn()};
   channels.push(channel);sockets.push(socket);return socket;
  });
  const token=async()=>'token';
  const hook=renderHook(({roomId})=>{const [state,dispatch]=useReducer(chatReducer,initialChatState);return {state,feed:useRealtimeRoom(roomId,dispatch,token,factory)};},{initialProps:{roomId:'community-appeal'}});
  const messages=Array.from({length:25},(_,index)=>({_id:String(index),roomId:'community-appeal',createdAt:'2026-01-01T00:00:00Z',text:`message ${index}`}));
  act(()=>{for(const message of messages)channels[0].handlers['chat-message'](message);});
  expect(factory).toHaveBeenCalledTimes(1);expect(hook.result.current.state.byRoom['community-appeal']).toHaveLength(25);
  await act(async()=>{resolveHistory({ok:true,json:async()=>({messages:[messages[0]]})});});
  expect(hook.result.current.state.byRoom['community-appeal']).toHaveLength(25);
  expect(factory).toHaveBeenCalledTimes(1);
  const beforeReload=fetch.mock.calls.length;
  act(()=>channels[0].handlers['history-reconcile']());
  await waitFor(()=>expect(fetch.mock.calls.length).toBe(beforeReload+1));
  expect(factory).toHaveBeenCalledTimes(1);
  hook.rerender({roomId:'hen-ho'});
  expect(channels[0].unbind_all).toHaveBeenCalledTimes(1);expect(sockets[0].disconnect).toHaveBeenCalledTimes(1);
  expect(sockets[0].unsubscribe).toHaveBeenCalledWith('private-room-community-appeal');
  hook.unmount();expect(sockets[1].disconnect).toHaveBeenCalledTimes(1);
 });
 it('aborts history on teardown and ignores late old-room results',async()=>{
  vi.stubEnv('VITE_PUSHER_KEY','');
  const requests=[];
  vi.stubGlobal('fetch',vi.fn((_url,options)=>new Promise((resolve)=>requests.push({resolve,signal:options.signal}))));
  const token=async()=>'token';
  const dispatch=vi.fn();
  const hook=renderHook(({roomId})=>useRealtimeRoom(roomId,dispatch,token),{initialProps:{roomId:'community-appeal'}});
  await waitFor(()=>expect(requests).toHaveLength(1));
  hook.rerender({roomId:'hen-ho'});
  await waitFor(()=>expect(requests).toHaveLength(2));
  expect(requests[0].signal.aborted).toBe(true);
  await act(async()=>requests[0].resolve({ok:true,json:async()=>({messages:[]})}));
  expect(dispatch).not.toHaveBeenCalled();
  hook.unmount();expect(requests[1].signal.aborted).toBe(true);
 });
});
