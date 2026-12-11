import mongoose from 'mongoose';
import Pusher from 'pusher';
import {createApp} from './app.js';
import EvidenceReel from './models/EvidenceReel.js';
import AppealSignature from './models/AppealSignature.js';
import Message from '../../hw3/server/models/Message.js';
import {AppealDraft} from '../../hw2/server/drafts.js';
import {startChatStream} from '../../hw3/server/stream.js';
if(!process.env.MONGODB_URI)throw new Error('Configure MONGODB_URI in .env');
await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:10000});
await Promise.all([EvidenceReel.init(),AppealSignature.init(),Message.init(),AppealDraft.init()]);
const keys=['PUSHER_APP_ID','PUSHER_KEY','PUSHER_SECRET','PUSHER_CLUSTER'];
const pusher=keys.every(key=>process.env[key])?new Pusher({appId:process.env.PUSHER_APP_ID,key:process.env.PUSHER_KEY,secret:process.env.PUSHER_SECRET,cluster:process.env.PUSHER_CLUSTER,useTLS:true}):null;
if(!pusher)console.warn('Pusher unavailable; live chat fanout disabled until configured.');
const watcher=pusher?startChatStream({Message,pusher,onStatus:status=>console.log('Chat stream:',status)}):null;
const server=createApp({pusher,production:process.env.NODE_ENV==='production'}).listen(Number(process.env.PORT)||3001,()=>console.log('Lab05 server ready'));
let stopping=false;
async function shutdown(){if(stopping)return;stopping=true;const force=setTimeout(()=>process.exit(1),10000);force.unref();await new Promise(resolve=>server.close(resolve));await watcher?.stop();await mongoose.disconnect();clearTimeout(force);}
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>void shutdown().catch(()=>process.exit(1)));
