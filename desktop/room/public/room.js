'use strict';
const $=id=>document.getElementById(id);
const invite=location.hash.slice(1);
if(invite){if(invite!==sessionStorage.getItem('invitation'))sessionStorage.removeItem('session');sessionStorage.setItem('invitation',invite);history.replaceState(null,'',location.pathname);}
let token=sessionStorage.getItem('session')||'', room, received, busy=false, connected=false, reading=false, revision=0;
const buttons=[];
function say(text){$('message').textContent=text;}
async function api(route,data){
  const response=await fetch(route,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(data),signal:AbortSignal.timeout(8000)});
  const result=await response.json();
  if(response.status===401){token='';sessionStorage.removeItem('session');room=null;$('room').hidden=true;$('arrival').hidden=false;}
  if(!response.ok)throw Error(result.error||'Room unavailable.');
  return result;
}
function clock(){
  if(!room)return;
  const t=room.timer;
  const ms=t.endsAt ? t.endsAt-room.now-(performance.now()-received) : t.remaining;
  const seconds=Math.max(0,Math.ceil(ms/1000));
  $('time').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
function show(next){
  room=next;received=performance.now();connected=true;
  $('arrival').hidden=true;$('room').hidden=false;$('name').textContent=room.name;$('preset').textContent=room.preset;
  const boardNames={'Friends':'Noticeboard','Study group':'Study plan','Classroom':'Class assignments','Team':'Team board'};
  $('board-heading').textContent=boardNames[room.preset]||'Noticeboard';
  $('connection').textContent='Connected';$('phase').textContent=room.timer.kind+' · '+room.timer.phase;
  $('start').textContent=room.timer.phase==='Running'?'Pause':room.timer.phase==='Paused'?'Resume':'Begin';
  $('finish').disabled=!['Running','Paused'].includes(room.timer.phase);
  $('length').disabled=['Running','Paused'].includes(room.timer.phase);
  $('facilitator').hidden=$('invites').hidden=$('post').hidden=!room.owner;
  const me=room.members.find(p=>p.id===room.me);$('status').value=me?.status||'Available';
  for(const [i,b] of buttons.entries()){
    const seated=room.members.find(m=>m.seat===i+1);
    b.textContent='Desk '+(i+1)+' · '+(seated?.name||'Take a seat');
    b.disabled=!!seated&&seated.id!==room.me;b.setAttribute('aria-pressed',String(seated?.id===room.me));
  }
  $('coffee').hidden=room.preset==='Classroom';$('accept').checked=room.acceptsCheers;
  $('thanks').textContent=room.cheers ? 'Coffee received · '+room.cheers : '';
  const peopleKey=JSON.stringify([room.me,room.members]);
  if($('people').dataset.key!==peopleKey){
    $('people').dataset.key=peopleKey;
    $('people').replaceChildren(...room.members.map(m=>{
      const li=document.createElement('li');li.textContent=m.name+(m.owner?' (host)':'')+' · '+m.status;
      if(m.id!==room.me && m.acceptsCheers){const b=document.createElement('button');b.textContent='Send coffee';b.onclick=()=>action({type:'cheer',id:m.id});li.append(b);}
      if(room.owner && !m.owner){const b=document.createElement('button');b.textContent='Remove guest';b.onclick=()=>{if(confirm('Disconnect '+m.name+'? Replace the invitation to prevent rejoining with the old link.'))void action({type:'dismiss',id:m.id});};li.append(b);}
      return li;
    }));
  }
  const boardKey=JSON.stringify([room.owner,room.board]);
  if($('board').dataset.key!==boardKey){
    $('board').dataset.key=boardKey;
    $('board').replaceChildren(...room.board.map(n=>{const li=document.createElement('li');li.textContent=n.text;
      if(n.url){li.textContent='';const a=document.createElement('a');a.textContent=n.text;a.href=n.url;a.rel='noopener noreferrer';a.target='_blank';li.append(a);}
      if(n.startsAt){li.append(' · '+new Date(n.startsAt).toLocaleString());const cal=document.createElement('button');cal.textContent='Save to calendar';cal.onclick=()=>calendar(n);li.append(cal);}
      if(room.owner){const b=document.createElement('button');b.textContent='Remove';b.onclick=()=>action({type:'remove',id:n.id});li.append(b);}return li;}));
  }
  $('empty').hidden=room.board.length>0;clock();
}
async function action(data){
  if(busy||!connected){say('Wait for the room connection.');return false;}
  busy=true;revision++;
  try{const result=await api('/action',data);
    if(result.left){sessionStorage.removeItem('session');location.reload();return true;}
    if(result.invite){$('link').hidden=false;$('link').value=result.invite;$('link').select();say('Copy this guest link.');}
    else {show(result);say('');}return true;
  }catch(e){say(e.message);return false;}finally{busy=false;}
}
async function sync(){
  if(!token||busy||reading)return;
  const generation=revision;reading=true;
  try{const next=await api('/state',{});if(generation===revision)show(next);}
  catch(e){if(generation===revision){connected=false;$('connection').textContent='Reconnecting…';if(!room)say(e.message);}}
  finally{reading=false;}
}
for(let i=1;i<=8;i++){const b=document.createElement('button');b.onclick=()=>action({type:'seat',seat:i});buttons.push(b);$('seats').append(b);}
$('join').onsubmit=async e=>{
  e.preventDefault();if(busy)return;busy=true;
  try{const r=await api('/join',{key:sessionStorage.getItem('invitation'),name:$('join').elements.name.value});
    token=r.token;sessionStorage.setItem('session',token);show(r.state);say('');
  }catch(e){say(e.message);}finally{busy=false;}
};
$('type').onchange=()=>{const kind=$('type').value;$('resource').hidden=kind!=='resource';$('schedule').hidden=kind!=='session';$('post').elements.url.required=kind==='resource';$('post').elements.when.required=kind==='session';};
$('accept').onchange=()=>action({type:'acceptCheers',enabled:$('accept').checked});
$('status').onchange=()=>action({type:'status',status:$('status').value});
$('start').onclick=()=>{const minutes=Number($('length').value);return action({type:room.timer.phase==='Running'?'pause':room.timer.phase==='Paused'?'resume':'start',kind:minutes===5?'Break':'Focus',minutes});};
$('finish').onclick=()=>action({type:'finish'});
$('leave').onclick=()=>action({type:'leave'});
$('renew').onclick=()=>action({type:'invite'});
$('post').onsubmit=async e=>{e.preventDefault();const field=$('post').elements.text;const text=field.value;
  const id=Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('');
  const kind=$('type').value;
  if(await action({type:'post',text,id,kind,url:$('post').elements.url.value,startsAt:Date.parse($('post').elements.when.value)})&&field.value===text){
    $('post').reset();$('type').onchange();
  }};
function calendar(item){
  const utc=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const escape=text=>text.replaceAll('\\','\\\\').replaceAll(';','\\;').replaceAll(',','\\,').replace(/\r\n|\r|\n/g,'\\n');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LARP Library//Room calendar//EN','BEGIN:VEVENT','UID:'+encodeURIComponent(item.id)+'@larp-library','DTSTAMP:'+utc(Date.now()),'DTSTART:'+utc(item.startsAt),'DURATION:PT25M','SUMMARY:'+escape(item.text),'END:VEVENT','END:VCALENDAR',''];
  const url=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar'}));const a=document.createElement('a');a.href=url;a.download='reading-room.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
void sync();setInterval(sync,3000);setInterval(clock,250);
