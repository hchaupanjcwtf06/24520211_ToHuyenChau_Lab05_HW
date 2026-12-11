import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import Message from '../server/models/Message.js';
import { startChatStream } from '../server/stream.js';
let replica, watcher;
beforeAll(async()=>{replica=await MongoMemoryReplSet.create({replSet:{count:1}});await mongoose.connect(replica.getUri(),{dbName:'hw3_isolated_test',monitorCommands:true});await Message.init();});
afterAll(async()=>{await watcher?.stop();await mongoose.disconnect();await replica?.stop();});
it('persists 25 real MongoDB messages and fans out each ID to its own room exactly once',async()=>{
 const delivered=[];
 const client=mongoose.connection.getClient();
 const ready=new Promise(resolve=>{const listener=(event)=>{if(event.commandName==='aggregate'){client.off('commandSucceeded',listener);resolve();}};client.on('commandSucceeded',listener);});
 watcher=startChatStream({Message,pusher:{trigger:async(channel,event,payload)=>delivered.push({channel,event,payload})}});
 // Wait for the real change-stream aggregate command to finish before writes.
 await ready;
 await Message.create(Array.from({length:25},(_,index)=>({roomId:index%2?'hen-ho':'community-appeal',senderUid:'test',senderName:'Test member',text:`Synthetic test ${index}`})));
 await vi.waitFor(()=>expect(delivered.filter(item=>item.event==='chat-message')).toHaveLength(25),{timeout:15000,interval:100});
 const messages=delivered.filter(item=>item.event==='chat-message');
 expect(new Set(messages.map(item=>item.payload._id)).size).toBe(25);
 for(const item of messages)expect(item.channel).toBe(`private-room-${item.payload.roomId}`);
 expect(await Message.countDocuments()).toBe(25);
},30000);
