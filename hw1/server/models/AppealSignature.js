import mongoose from 'mongoose';
const schema=new mongoose.Schema({reelId:{type:mongoose.Schema.Types.ObjectId,ref:'EvidenceReel',required:true},voterHash:{type:String,required:true,match:/^[a-f0-9]{64}$/}},{timestamps:true});
schema.index({reelId:1,voterHash:1},{unique:true});
export default mongoose.models.AppealSignature||mongoose.model('AppealSignature',schema);
