import {it,expect} from 'vitest';
import {fixtures} from './seed.js';
it('has both player filters without invented sources or measurements',()=>{expect(fixtures.flatMap(r=>r.players)).toEqual(['Himass','TanVuu']);for(const r of fixtures){expect(r.provenance.status).toBe('synthetic');expect(r.videoUrl).toBe('');expect(r.fpsMeasured).toBe(false);}});
