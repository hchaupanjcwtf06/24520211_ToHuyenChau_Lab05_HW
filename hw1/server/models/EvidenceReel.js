import mongoose from 'mongoose';
const finite = {validator:Number.isFinite,message:'Must be finite'};
const optionalNumber = {type:Number,validate:{validator:v=>v===null||Number.isFinite(v),message:'Must be finite or unavailable'},default:null};
const schema = new mongoose.Schema({
 title:{type:String,required:true,trim:true,maxLength:200},
 videoUrl:{type:String,default:'',validate:{validator:v=>!v||/^https?:\/\//.test(v),message:'HTTP(S) media URL required'}},
 fps:{type:Number,required:true,default:60,min:0,validate:finite},
 fpsMeasured:{type:Boolean,default:false},
 verticalRecoilDeg:optionalNumber,syncOffsetMs:optionalNumber,baselineRecoilDeg:optionalNumber,
 players:[{type:String,enum:['Himass','TanVuu']}],stage:{type:String,required:true,maxLength:100},region:{type:String,maxLength:100,default:''},
 endorsements:{type:Number,default:0,min:0,validate:Number.isInteger},
 provenance:{status:{type:String,enum:['synthetic','unverified','verified'],default:'unverified'},sourceUrl:{type:String,default:''},license:{type:String,default:''}},
 telemetrySamples:[{_id:false,timestampMs:Number,fps:Number}],
 timeline:{banAt:Date,handcamAt:Date,sourceUrl:String,uncertaintyMs:{type:Number,min:0}},
 seedKey:{type:String,index:{unique:true,sparse:true}}
},{timestamps:true,strict:'throw'});
schema.index({createdAt:-1,endorsements:-1});
export default mongoose.models.EvidenceReel || mongoose.model('EvidenceReel',schema);
