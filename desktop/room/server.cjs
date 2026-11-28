const http = require('node:http');
const {randomBytes} = require('node:crypto');
const {readFileSync} = require('node:fs');
const path = require('node:path');

const secret = () => randomBytes(32).toString('base64url');
const minute = 60000;
const assets = new Map(Object.entries({
  '/': ['index.html', 'text/html'], '/room.js': ['room.js', 'text/javascript'],
  '/room.css': ['room.css', 'text/css']
}).map(([url, [file, mime]]) => [url, {mime, body:readFileSync(path.join(__dirname,'public',file))}]));

function fail(status, message) { throw Object.assign(new Error(message), {status}); }
function label(value, max) {
  if (typeof value !== 'string' || !value.trim() || value.length > max) fail(400,'Enter 1 to '+max+' characters.');
  return value.trim();
}

async function createRoom({address='127.0.0.1', port=0, name='The reading room', preset='Friends', boardStore, onInvite, publicOrigin}={}) {
  const ownerKey = secret();
  let invite = secret(), expires = Date.now()+12*60*minute;
  const members = new Map(), attempts = new Map();
  let board = boardStore?.load() ?? [];
  let timer = {phase:'Ready',endsAt:0,remaining:25*minute,kind:'Focus'};
  let origin;
  function clean(now) {
    for (const [token,m] of members) {
      if (now-m.seen > 2*minute) m.seat=null;
      if (m.expires<=now) members.delete(token);
    }
    for (const [ip,b] of attempts) if (now>=b.until) attempts.delete(ip);
    if (timer.endsAt && timer.endsAt<=now) timer={...timer,phase:'Finished',remaining:0,endsAt:0};
  }
  function snapshot(me, now) {
    return {name,preset,now,timer,board,me:me.id,owner:me.owner,acceptsCheers:me.acceptsCheers,cheers:me.cheers,
      members:[...members.values()].filter(m=>now-m.seen<=2*minute).map(({id,name,seat,status,owner,acceptsCheers})=>({id,name,seat,status,owner,acceptsCheers}))};
  }
  function rate(ip, now) {
    const bucket=attempts.get(ip) ?? {count:0,until:now+minute};
    if (!attempts.has(ip) && attempts.size>=2048) fail(429,'Room is busy.');
    attempts.set(ip,bucket);
    if (++bucket.count>1800) fail(429,'Too many requests. Try again in a minute.');
  }
  async function body(req) {
    if (req.headers['content-type']!=='application/json') fail(415,'Send JSON.');
    const parts=[];let length=0;
    for await (const chunk of req) {length+=chunk.length;if(length>4096) fail(413,'Request too large.');parts.push(chunk);}
    try {const value=JSON.parse(Buffer.concat(parts).toString());if(value && typeof value==='object' && !Array.isArray(value)) return value;} catch {}
    fail(400,'Invalid request.');
  }
  const server=http.createServer({requestTimeout:10000,headersTimeout:10000,maxHeaderSize:8192},async(req,res)=>{
    const reply=(status,value)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(value));};
    res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
    try {
      if(req.headers.host!==new URL(origin).host) fail(403,'Unknown room address.');
      const now=Date.now();clean(now);rate(req.socket.remoteAddress,now);
      const asset=assets.get(req.url);
      if(asset && req.method==='GET'){res.writeHead(200,{'Content-Type':asset.mime+'; charset=utf-8'});res.end(asset.body);return;}
      if(req.method!=='POST'||!['/join','/state','/action'].includes(req.url)) fail(404,'Room endpoint unavailable.');
      if(req.headers.origin!==origin) fail(403,'Open the invitation in your browser.');
      const data=await body(req);
      if(req.url==='/join'){
        const owner=data.key===ownerKey;
        if(!owner && (data.key!==invite || expires<=now)) fail(403,'This invitation is invalid or expired.');
        const display=label(data.name,40);
        if(members.size>=128) fail(409,'This room is full.');
        const token=secret(), me={id:secret().slice(0,16),name:display,owner,acceptsCheers:false,cheers:0,lastCheer:0,seat:null,status:'Available',seen:now,expires:now+12*60*minute};
        members.set(token,me);return reply(200,{token,state:snapshot(me,now)});
      }
      const token=req.headers.authorization?.replace(/^Bearer /,'');const me=members.get(token);
      if(!me) fail(401,'Your session ended. Open an invitation to rejoin.');
      me.seen=now;
      if(req.url==='/state') return reply(200,snapshot(me,now));
      switch(data.type){
        case 'seat':
          if(!Number.isInteger(data.seat)||data.seat<1||data.seat>8) fail(400,'Unknown desk.');
          if([...members.values()].some(m=>m!==me && m.seat===data.seat)) fail(409,'Someone just took this desk.');
          me.seat=data.seat;break;
        case 'status':
          if(!['Available','Focusing','On a break'].includes(data.status)) fail(400,'Unknown status.');
          me.status=data.status;break;
        case 'acceptCheers':
          me.acceptsCheers=preset!=='Classroom' && data.enabled===true;break;
        case 'cheer': {
          const recipient=[...members.values()].find(m=>m.id===data.id);
          if(!recipient?.acceptsCheers || recipient===me || preset==='Classroom')fail(400,'This reader is unavailable.');
          if(now-me.lastCheer<minute)fail(429,'Give it a minute before sending another coffee.');
          me.lastCheer=now;recipient.cheers++;break;
        }
        case 'leave': members.delete(token);return reply(200,{left:true});
        default: {
          if(!me.owner) fail(403,'Only the host can change this.');
          switch(data.type){
            case 'start':
              if(timer.endsAt) break;
              if(!['Focus','Break'].includes(data.kind)||![5,15,25,50].includes(data.minutes)) fail(400,'Choose a session preset.');
              timer={kind:data.kind,phase:'Running',remaining:data.minutes*minute,endsAt:now+data.minutes*minute};break;
            case 'pause':
              if(timer.endsAt) timer={...timer,remaining:Math.max(0,timer.endsAt-now),endsAt:0,phase:'Paused'};break;
            case 'resume':
              if(timer.phase==='Paused') timer={...timer,phase:'Running',endsAt:now+timer.remaining};break;
            case 'finish':timer={...timer,phase:'Finished',remaining:0,endsAt:0};break;
            case 'post': {
              const item={id:label(data.id,64),text:label(data.text,240)};
              if(data.kind==='resource'){
                let url;try{url=new URL(label(data.url,1000));}catch{fail(400,'Enter a complete HTTPS link.');}
                if(url.protocol!=='https:' || url.username || url.password)fail(400,'Use an HTTPS link without credentials.');
                item.url=url.href;
              }else if(data.kind==='session'){
                if(!Number.isSafeInteger(data.startsAt)||data.startsAt<now-minute||data.startsAt>now+366*24*60*minute)fail(400,'Choose a session within the next year.');
                item.startsAt=data.startsAt;
              }
              if(board.some(b=>b.id===item.id))break;
              if(board.length>=20)fail(409,'Remove a board note first.');
              const next=[...board,item];boardStore?.save(next);board=next;break;
            }
            case 'remove': {const next=board.filter(b=>b.id!==data.id);boardStore?.save(next);board=next;break;}
            case 'dismiss': {
              const entry=[...members.entries()].find(([,m])=>m.id===data.id);
              if(!entry || entry[1].owner)fail(400,'Choose a guest to remove.');
              members.delete(entry[0]);break;
            }
            case 'invite': invite=secret();expires=now+12*60*minute;onInvite?.(origin+'/#'+invite);return reply(200,{invite:origin+'/#'+invite});
            default: fail(400,'Unknown room action.');
          }
        }
      }
      reply(200,snapshot(me,now));
    }catch(e){if(!res.destroyed)reply(e.status||500,{error:e.status?e.message:'Room storage or connection unavailable.'});}
  });
  server.maxConnections=128;
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,address,resolve);});
  origin=publicOrigin || ('http://'+address+':'+server.address().port);
  function summary(){const now=Date.now();clean(now);return {name,preset,timer,readers:[...members.values()].filter(m=>now-m.seen<=2*minute).length};}
  return {origin,summary,host:origin+'/#'+ownerKey,invite:origin+'/#'+invite, close:()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();})};
}
module.exports={createRoom};
