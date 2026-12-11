// Lifecycle adapted from the user's completed Exercise 3 scripts/dev.js.
import {spawn} from 'node:child_process';
import {ensureReplicaSet} from './localMongo.js';
const database=await ensureReplicaSet();
const children=[spawn(process.execPath,['--env-file-if-exists=.env','hw1/server/index.js'],{stdio:'inherit',windowsHide:true}),spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5173','--strictPort'],{stdio:'inherit',windowsHide:true})];
let closing=false;
async function close(code=0){if(closing)return;closing=true;for(const child of children)child.kill();await database.close();process.exit(code);}
for(const child of children){child.once('error',()=>void close(1));child.once('exit',code=>void close(code||0));}
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>void close());
