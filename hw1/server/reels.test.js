import express from 'express';
import request from 'supertest';
import {it,expect,vi} from 'vitest';
import {createReelsRouter,errorHandler} from './reels.js';
it('validates parameters before DB access and returns safe DB errors',async()=>{const model={find:vi.fn(()=>{throw new Error('private connection string');})};const app=express().use('/api/v2',createReelsRouter({EvidenceReel:model})).use(errorHandler);expect((await request(app).get('/api/v2/reels?page=0')).status).toBe(400);expect(model.find).not.toHaveBeenCalled();const failed=await request(app).get('/api/v2/reels');expect(failed.status).toBe(500);expect(failed.text).not.toContain('private connection');});
