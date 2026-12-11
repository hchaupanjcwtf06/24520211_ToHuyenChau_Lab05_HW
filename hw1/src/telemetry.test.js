import {it,expect,vi} from 'vitest';
import {fpsStatus,calcZoneDelta} from './RecoilTelemetryHud.jsx';
import {submitEndorsement} from './PetitionControl.jsx';
it('uses slide thresholds and never labels missing FPS nominal',()=>{expect(fpsStatus(59.4)).toBe('NOMINAL');expect(fpsStatus(59.39)).toBe('MARGINAL');expect(fpsStatus(55)).toBe('MARGINAL');expect(fpsStatus(54.99)).toBe('DESYNC');expect(fpsStatus(null)).toBe('UNAVAILABLE');expect(calcZoneDelta({region:'A',verticalRecoilDeg:3,baselineRecoilDeg:2},'A')).toBe(1);expect(calcZoneDelta({region:'A'},'A')).toBe(null);});
it('uses authoritative response and gives duplicate feedback',async()=>{const fetcher=vi.spyOn(globalThis,'fetch').mockResolvedValueOnce({ok:true,json:async()=>({_id:'a',endorsements:8})}).mockResolvedValueOnce({ok:false,status:409});expect((await submitEndorsement('a','token')).endorsements).toBe(8);await expect(submitEndorsement('a','token')).rejects.toMatchObject({status:409});fetcher.mockRestore();});
