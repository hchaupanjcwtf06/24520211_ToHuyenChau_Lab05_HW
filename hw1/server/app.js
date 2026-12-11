import express from 'express';
import cors from 'cors';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import EvidenceReel from './models/EvidenceReel.js';
import AppealSignature from './models/AppealSignature.js';
import Message from '../../hw3/server/models/Message.js';
import {verifyFirebaseToken} from './auth.js';
import {createReelsRouter,errorHandler} from './reels.js';
import {createEndorsementRouter} from './endorsements.js';
import {createCopilotRouter} from '../../hw2/server/router.js';
import {createChatRouter} from '../../hw3/server/router.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
export function createApp({pusher=null,authenticate=verifyFirebaseToken,models={EvidenceReel,AppealSignature,Message},production=false}={}){
 const app=express();app.disable('x-powered-by');app.set('trust proxy',process.env.TRUSTED_PROXIES?.split(',').filter(Boolean)||false);
 const origins=(process.env.CLIENT_ORIGIN||process.env.RENDER_EXTERNAL_URL||'http://127.0.0.1:5173').split(',').map(origin=>origin.trim());
 app.use(cors({origin:(origin,callback)=>callback(null,!origin||origins.includes(origin))}));
 app.use(express.json({limit:'32kb'}));app.use(express.urlencoded({extended:false,limit:'8kb'}));
 app.get('/health',(_req,res)=>res.json({status:'ok',realtimeConfigured:Boolean(pusher)}));
 app.use('/api/v2',createReelsRouter(models));
 app.use('/api/v2',createEndorsementRouter({...models,verifyFirebaseToken:authenticate}));
 app.use('/api/v2',createCopilotRouter({...models,verifyFirebaseToken:authenticate}));
 app.use('/api/v2',createChatRouter({...models,pusher,verifyFirebaseToken:authenticate}));
 app.use('/api',(_req,res)=>res.status(404).json({error:'Endpoint not found'}));
 if(production){app.use(express.static(path.join(root,'dist')));app.get('/{*splat}',(_req,res)=>res.sendFile(path.join(root,'dist/index.html')));}
 app.use(errorHandler);return app;
}
