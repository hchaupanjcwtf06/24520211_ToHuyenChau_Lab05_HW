import {Router} from 'express';
import {z} from 'zod';
const querySchema=z.object({page:z.coerce.number().int().min(1).default(1),limit:z.coerce.number().int().min(1).max(50).default(12),player:z.enum(['Himass','TanVuu']).optional(),stage:z.string().trim().min(1).max(100).optional()}).strict();
export function createReelsRouter({EvidenceReel}){
 const router=Router();
 router.get('/reels',async(req,res)=>{const parsed=querySchema.safeParse(req.query);if(!parsed.success)return res.status(400).json({error:'Invalid reel query'});const {page,limit,player,stage}=parsed.data;const filter={};if(player)filter.players=player;if(stage)filter.stage=stage;const [items,total]=await Promise.all([EvidenceReel.find(filter).sort({createdAt:-1,_id:-1}).skip((page-1)*limit).limit(limit).lean(),EvidenceReel.countDocuments(filter)]);res.json({items,total,page,totalPages:Math.ceil(total/limit)});});
 return router;
}
export function errorHandler(error,_req,res,_next){if(res.headersSent)return _next(error);const status=error.status|| (error.name==='ValidationError'?400:500);res.status(status).json({error:status<500?error.message:'Service temporarily unavailable'});}
