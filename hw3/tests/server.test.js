import { describe, it, expect, vi } from 'vitest';
import express from 'express';
import request from 'supertest';
import { EventEmitter } from 'node:events';
import Message from '../server/models/Message.js';
import { createChatRouter } from '../server/router.js';
import { startChatStream } from '../server/stream.js';
import { chatReducer, initialChatState, mergeMessages } from '../src/chatReducer.js';
const roomId = 'community-appeal';
const message = { _id: '000000000000000000000001', roomId, senderUid: 'verified', senderName: 'Verified name', role: 'member', text: 'Hello', createdAt: new Date('2026-01-01T00:00:00Z') };
function setup() {
 const store = { create: vi.fn(async (value) => ({ ...message, ...value })), find: vi.fn(() => ({ sort: () => ({ limit: () => ({ lean: async () => [message] }) }) })) };
 const pusher = { authorizeChannel: vi.fn(() => ({ auth: 'test-signature' })), trigger: vi.fn() };
 const app = express(); app.use(express.json());
 app.use('/api/v2', createChatRouter({ Message: store, pusher, verifyFirebaseToken(req,res,next) { if(req.headers.authorization !== 'Bearer test') return res.status(401).json({error:'Unauthorized'}); req.user={uid:'verified',name:'Verified name',role:'admin'}; next(); } }));
 return { app, store, pusher };
}
describe('room contract and persistence', () => {
 it('merges history/live by ID and never leaks rooms or mutates state', () => {
  const next = chatReducer(initialChatState, {type:'merge',roomId,messages:[message,{...message,_id:'other',roomId:'hen-ho'}]});
  expect(next.byRoom[roomId]).toHaveLength(1); expect(initialChatState.byRoom).toEqual({});
  expect(mergeMessages(next.byRoom[roomId],[message],roomId)).toHaveLength(1);
  expect(chatReducer(next,{type:'select',roomId:'unknown'})).toBe(next);
 });
 it('rejects invalid schema fields and constrains role and index', () => {
  const bad = new Message({...message,roomId:'unknown',role:'admin',text:' '});
  expect(Object.keys(bad.validateSync().errors)).toEqual(expect.arrayContaining(['roomId','role','text']));
  expect(Message.schema.indexes()[0][0]).toEqual({roomId:1,createdAt:-1,_id:-1});
 });
 it('guards history and writes before database access', async () => {
  const {app,store}=setup();
  await request(app).get(`/api/v2/rooms/${roomId}/messages`).expect(401);
  await request(app).post(`/api/v2/rooms/${roomId}/messages`).send({text:'hello'}).expect(401);
  expect(store.find).not.toHaveBeenCalled(); expect(store.create).not.toHaveBeenCalled();
 });
 it('scopes bounded history and rejects malformed parameters',async()=>{
  const {app,store}=setup();
  const result=await request(app).get(`/api/v2/rooms/${roomId}/messages?limit=20`).set('Authorization','Bearer test').expect(200);
  expect(result.body.messages[0].roomId).toBe(roomId); expect(store.find).toHaveBeenCalledWith({roomId});
  await request(app).get(`/api/v2/rooms/${roomId}/messages?limit=101`).set('Authorization','Bearer test').expect(400);
  await request(app).get('/api/v2/rooms/invalid/messages').set('Authorization','Bearer test').expect(400);
 });
 it('derives identity and role server-side, rejects spoof fields and never emits from route',async()=>{
  const {app,store,pusher}=setup();
  await request(app).post(`/api/v2/rooms/${roomId}/messages`).set('Authorization','Bearer test').send({text:' hello '}).expect(201);
  expect(store.create).toHaveBeenCalledWith({roomId,text:'hello',senderUid:'verified',senderName:'Verified name',role:'member'});
  await request(app).post(`/api/v2/rooms/${roomId}/messages`).set('Authorization','Bearer test').send({text:'x',senderUid:'spoof'}).expect(400);
  expect(store.create).toHaveBeenCalledTimes(1); expect(pusher.trigger).not.toHaveBeenCalled();
 });
 it('authorizes only valid private channels for authenticated members',async()=>{
  const {app,pusher}=setup();
  await request(app).post('/api/v2/pusher/auth').send({socket_id:'1.2',channel_name:`private-room-${roomId}`}).expect(401);
  await request(app).post('/api/v2/pusher/auth').set('Authorization','Bearer test').send({socket_id:'1.2',channel_name:'private-room-invalid'}).expect(403);
  await request(app).post('/api/v2/pusher/auth').set('Authorization','Bearer test').send({socket_id:'1.2',channel_name:`private-room-${roomId}`}).expect(200);
  expect(pusher.authorizeChannel).toHaveBeenCalledTimes(1);
 });
});
describe('controlled change stream',()=>{
 it('emits one scoped insert, catches delivery failure, resumes once and closes',async()=>{
  vi.useFakeTimers();
  const streams=[]; const watch=vi.fn(()=>{const stream=new EventEmitter();stream.close=vi.fn(async()=>{});streams.push(stream);return stream;});
  const pusher={trigger:vi.fn(async()=>{})};
  const handle=startChatStream({Message:{watch},pusher,retryMs:10});
  streams[0].emit('change',{operationType:'update',fullDocument:message});
  streams[0].emit('change',{_id:'resume',operationType:'insert',fullDocument:message});
  await vi.advanceTimersByTimeAsync(0);
  expect(pusher.trigger).toHaveBeenCalledTimes(1); expect(pusher.trigger.mock.calls[0][0]).toBe(`private-room-${roomId}`);
  streams[0].emit('error',new Error('offline')); streams[0].emit('close');
  await vi.advanceTimersByTimeAsync(10);
  expect(watch).toHaveBeenCalledTimes(2); expect(watch.mock.calls[1][1]).toEqual({resumeAfter:'resume'});
  expect(pusher.trigger).toHaveBeenCalledWith(['private-room-community-appeal','private-room-hen-ho'],'history-reconcile',{});
  await handle.stop(); await vi.advanceTimersByTimeAsync(1000);
  expect(watch).toHaveBeenCalledTimes(2); expect(streams[1].close).toHaveBeenCalledTimes(1);
  vi.useRealTimers();
 });
});
