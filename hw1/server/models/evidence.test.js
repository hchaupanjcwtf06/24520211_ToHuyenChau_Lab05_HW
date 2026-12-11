import {it,expect} from 'vitest';
import EvidenceReel from './EvidenceReel.js';
it('rejects missing title/stage, negative counters and invalid numeric metadata',()=>{
 expect(new EvidenceReel({}).validateSync().errors).toHaveProperty('title');
 expect(new EvidenceReel({title:'Test',stage:'Final',endorsements:-1,fps:NaN}).validateSync().errors).toHaveProperty('endorsements');
 const reel=new EvidenceReel({title:'Synthetic',stage:'Final'});expect(reel.fps).toBe(60);expect(reel.fpsMeasured).toBe(false);expect(reel.verticalRecoilDeg).toBe(null);
 expect(reel.validateSync()).toBeUndefined();
 expect(EvidenceReel.schema.indexes().some(([index])=>index.createdAt===-1&&index.endorsements===-1)).toBe(true);
});
