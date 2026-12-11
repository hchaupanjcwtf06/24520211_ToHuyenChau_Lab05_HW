import mongoose from 'mongoose';
import EvidenceReel from './models/EvidenceReel.js';
export const fixtures=['Himass','TanVuu'].map((player,i)=>({seedKey:`synthetic-${player}`,title:`Synthetic ${player} fixture — not official evidence`,players:[player],stage:i?'Final':'Qualifier',region:'Demo',videoUrl:'',fps:60,fpsMeasured:false,verticalRecoilDeg:null,syncOffsetMs:null,provenance:{status:'synthetic',sourceUrl:'',license:'No media supplied'}}));
export async function seedFixtures(){for(const fixture of fixtures)await EvidenceReel.updateOne({seedKey:fixture.seedKey},{$setOnInsert:fixture},{upsert:true,runValidators:true});}
if(process.argv[1]?.endsWith('seed.js')){if(!process.env.MONGODB_URI)throw new Error('MONGODB_URI required');try{await mongoose.connect(process.env.MONGODB_URI);await seedFixtures();console.log('Synthetic fixtures inserted if absent; existing data preserved.');}finally{await mongoose.disconnect();}}
