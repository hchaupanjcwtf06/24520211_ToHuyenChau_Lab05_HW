import {it,expect,vi} from 'vitest';
import request from 'supertest';
import {createApp} from './app.js';
it('serves health, public machine docs, SPA and protected APIs',async()=>{const app=createApp({production:true});expect((await request(app).get('/health')).body).toEqual({status:'ok',realtimeConfigured:false});expect((await request(app).get('/llms.txt')).text).toContain('queryEvidenceTelemetry');expect((await request(app).get('/robots.txt')).text).toContain('Disallow');expect((await request(app).get('/workspace')).text).toContain('<div id="root">');expect((await request(app).get('/api/v2/rooms/hen-ho/messages')).status).toBe(401);expect((await request(app).post('/api/v2/pusher/auth')).status).toBe(401);});
it('uses the Render origin by default while rejecting unrelated CORS origins',async()=>{
 vi.stubEnv('CLIENT_ORIGIN','');vi.stubEnv('RENDER_EXTERNAL_URL','https://lab05-test.onrender.com');
 try{const app=createApp();const allowed=await request(app).get('/health').set('Origin','https://lab05-test.onrender.com');expect(allowed.headers['access-control-allow-origin']).toBe('https://lab05-test.onrender.com');const denied=await request(app).get('/health').set('Origin','https://unrelated.example');expect(denied.headers['access-control-allow-origin']).toBeUndefined();}finally{vi.unstubAllEnvs();}
});
