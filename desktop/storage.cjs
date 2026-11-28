// Electron utility process: the sole durable state writer.
const { DatabaseSync } = require('node:sqlite');
const { randomUUID } = require('node:crypto');
const { mkdirSync } = require('node:fs');
const { dirname } = require('node:path');
const port=process.parentPort;
(async()=>{
 const {initialState,recover,transition,checkpoint}=await import('../core/focus.mjs');
 mkdirSync(dirname(process.argv[2]),{recursive:true});
 const db=new DatabaseSync(process.argv[2]);
 db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS personal_state (id INTEGER PRIMARY KEY CHECK(id=1), json TEXT NOT NULL);');
 const read=db.prepare('SELECT json FROM personal_state WHERE id=1');
 const write=db.prepare('INSERT INTO personal_state(id,json) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET json=excluded.json');
 const row=read.get();
 let state=row?recover(JSON.parse(row.json)):initialState();
 if(state.version!==1) throw Error('Unsupported database version');
 function save(next){if(next!==state){write.run(JSON.stringify(next));state=next;port.postMessage({kind:'state',state});}}
 write.run(JSON.stringify(state));
 let wall=Date.now(), mono=performance.now();
 function checkClock(){const now=Date.now(),m=performance.now();const delta=now-wall-(m-mono);
  // A discontinuous clock must not award focus time.
  if(Math.abs(delta)>5000 && state.timer.status==='running') save(recover(state));
  else save(checkpoint(state,now));
  wall=now;mono=m;
 }
 const timer=setInterval(()=>{
  try{checkClock();}catch(error){port.postMessage({kind:'error',error:String(error)});}
 },500);
 port.on('message',({data})=>{
  const {requestId,command}=data;
  try{
   checkClock();
   if(command?.type==='shutdown'){clearInterval(timer);save(transition(state,{type:'pause'},Date.now(),randomUUID()));db.close();port.postMessage({kind:'reply',requestId,state});process.exit(0);return;}
   if(command?.type!=='get') save(transition(state,command,Date.now(),randomUUID()));
   port.postMessage({kind:'reply',requestId,state});
  }catch(error){port.postMessage({kind:'reply',requestId,error:error.message});}
 });
 port.postMessage({kind:'ready',state});
})().catch(error=>{port.postMessage({kind:'fatal',error:String(error)});process.exit(1);});
