import {it,expect} from 'vitest';
import request from 'supertest';
import {createApp} from './app.js';
it('serves health, public machine docs, SPA and protected APIs',async()=>{const app=createApp({production:true});expect((await request(app).get('/health')).body).toEqual({status:'ok',realtimeConfigured:false});expect((await request(app).get('/llms.txt')).text).toContain('queryEvidenceTelemetry');expect((await request(app).get('/robots.txt')).text).toContain('Disallow');expect((await request(app).get('/workspace')).text).toContain('<div id="root">');expect((await request(app).get('/api/v2/rooms/hen-ho/messages')).status).toBe(401);expect((await request(app).post('/api/v2/pusher/auth')).status).toBe(401);});
