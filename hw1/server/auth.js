import {getApps,initializeApp,applicationDefault} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
export function createTokenGuard(verify){return async(req,res,next)=>{const match=/^Bearer ([^\s]+)$/.exec(req.get('authorization')||'');if(!match)return res.status(401).json({error:'Valid Bearer token required'});try{const user=await verify(match[1]);if(!user?.uid)throw new Error('Missing UID');req.user=user;next();}catch{return res.status(401).json({error:'Invalid or expired token'});}};}
export const verifyFirebaseToken=createTokenGuard(async(token)=>{const app=getApps()[0]||initializeApp({credential:applicationDefault(),projectId:process.env.FIREBASE_PROJECT_ID});return getAuth(app).verifyIdToken(token,true);});
