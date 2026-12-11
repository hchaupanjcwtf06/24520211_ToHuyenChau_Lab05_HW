import express from 'express';
import request from 'supertest';
import {it,expect} from 'vitest';
import {createTokenGuard} from './auth.js';
it('requires exact Bearer and ignores body UID',async()=>{const app=express().use(express.json()).post('/',createTokenGuard(async token=>{if(token!=='valid')throw Error();return {uid:'verified'};}),(req,res)=>res.json({uid:req.user.uid}));for(const token of ['', 'Basic valid','Bearer invalid','Bearer valid extra'])expect((await request(app).post('/').set('Authorization',token)).status).toBe(401);expect((await request(app).post('/').set('Authorization','Bearer valid').send({uid:'spoof'})).body.uid).toBe('verified');});
