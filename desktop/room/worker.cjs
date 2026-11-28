const {DatabaseSync}=require('node:sqlite');
const {createRoom}=require('./server.cjs');
const port=process.parentPort;
let room,db;
async function start(options) {
  db=new DatabaseSync(options.database);
  db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS boards (name TEXT PRIMARY KEY, content TEXT NOT NULL)');
  const key=JSON.stringify([options.preset,options.name]);
  const boardStore={load:()=>JSON.parse(db.prepare('SELECT content FROM boards WHERE name=?').get(key)?.content||'[]'),
    save:items=>db.prepare('INSERT INTO boards(name,content) VALUES(?,?) ON CONFLICT(name) DO UPDATE SET content=excluded.content').run(key,JSON.stringify(items))};
  room=await createRoom({...options,boardStore,onInvite:url=>port?.postMessage({updatedInvite:url})});
  if(port){
    let previous='';
    const report=()=>{const summary=room.summary(),json=JSON.stringify(summary);if(json!==previous){previous=json;port.postMessage({summary});}};
    setInterval(report,1000).unref();
  }
  return {summary:room.summary(),host:room.host,invite:room.invite};
}
async function stop(){await room?.close();db?.close();process.exit(0);}
if(port){
  port.once('message',async({data})=>{try{port.postMessage(await start(data));}catch(e){port.postMessage({error:e.message});}});
  port.on('message',({data})=>{if(data==='stop')void stop();});
}else{
  const origin=process.env.ROOM_ORIGIN;
  if(origin && new URL(origin).origin!==origin)throw Error('ROOM_ORIGIN must be a complete origin without a trailing slash.');
  const preset=process.env.ROOM_PRESET||'Study group';
  if(!['Friends','Study group','Classroom','Team'].includes(preset))throw Error('Unsupported ROOM_PRESET.');
  start({address:process.env.ROOM_BIND||'127.0.0.1',port:Number(process.env.PORT||4242),name:process.env.ROOM_NAME||'The reading room',preset,database:process.env.ROOM_DB||'shared-room.db',publicOrigin:origin})
    .then(({host,invite})=>{console.log('Private host link:',host);console.log('Guest invitation:',invite);})
    .catch(e=>{console.error(e.message);process.exit(1);});
  process.on('SIGTERM',stop);process.on('SIGINT',stop);
}
