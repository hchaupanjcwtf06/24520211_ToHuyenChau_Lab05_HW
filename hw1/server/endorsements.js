import {Router} from 'express';
import {createHash} from 'node:crypto';
import mongoose from 'mongoose';
export async function endorse({EvidenceReel,AppealSignature,reelId,ip,uid}){
 if(!/^[a-f\d]{24}$/i.test(reelId))throw Object.assign(new Error('Invalid reel ID'),{status:400});
 const voterHash=createHash('sha256').update(ip+uid).digest('hex');
 try{return await EvidenceReel.db.transaction(async session=>{
  if(!await EvidenceReel.exists({_id:reelId}).session(session))throw Object.assign(new Error('Reel not found'),{status:404});
  await AppealSignature.create([{reelId,voterHash}],{session});
  const reel=await EvidenceReel.findByIdAndUpdate(reelId,{$inc:{endorsements:1}},{new:true,runValidators:true,session});
  if(!reel)throw Object.assign(new Error('Reel not found'),{status:404});
  return reel;
 });}catch(error){if(error.code===11000)throw Object.assign(new Error('Already endorsed'),{status:409});throw error;}
}
export function createEndorsementRouter({EvidenceReel,AppealSignature,verifyFirebaseToken}){const router=Router();const handler=async(req,res)=>res.json(await endorse({EvidenceReel,AppealSignature,reelId:req.params.id,ip:req.ip,uid:req.user.uid}));router.patch('/reels/:id/endorse',verifyFirebaseToken,handler);router.post('/reels/:id/signatures',verifyFirebaseToken,handler);return router;}
export async function initializeEvidenceIndexes(EvidenceReel,AppealSignature){await EvidenceReel.init();await AppealSignature.init();if(mongoose.connection.readyState!==1)throw new Error('Database not ready');}
