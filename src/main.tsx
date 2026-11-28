import React,{useEffect,useState,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {initialState,remaining,recover,transition,checkpoint,type State,type Command,type Mode} from '../core/focus.mjs';
import './style.css';
import {Collection} from './Collection';
import {selected} from '../core/rooms.mjs';
import {HostPanel,type Hosting,type Summary} from './HostPanel';
import {PersonalData} from './PersonalData';
declare global {interface Window {library?:{hosting:Hosting;get:()=>Promise<State>;command:(command:Command)=>Promise<State>;subscribe:(cb:(s:State)=>void)=>()=>void;overlay:()=>Promise<void>;open:()=>Promise<void>;ghost:()=>Promise<boolean>;quit:()=>Promise<void>;exportData:()=>Promise<boolean>}}}
const bridge=window.library;
const isOverlay=location.hash==='#overlay'&&!!bridge;
const storageKey='larp-library.personal.v1';
function clock(ms:number,stopwatch=false){const sec=stopwatch?Math.floor(ms/1000):Math.ceil(ms/1000);return [Math.floor(sec/60),sec%60].map(v=>String(v).padStart(2,'0')).join(':');}
class Ambience {
 private ctx:AudioContext|null=null;private source:AudioBufferSourceNode|null=null;private gain:GainNode|null=null;private filter:BiquadFilterNode|null=null;
 async activate(){if(!this.ctx){this.ctx=new AudioContext();this.gain=this.ctx.createGain();this.filter=this.ctx.createBiquadFilter();this.filter.type='lowpass';this.filter.connect(this.gain);this.gain.connect(this.ctx.destination);this.gain.gain.value=0;}await this.ctx.resume();}
 update(s:State){if(!this.ctx||!this.gain||!this.filter)return;const ctx=this.ctx;
 if(s.volume===0){this.gain.gain.setTargetAtTime(0,ctx.currentTime,.04);if(this.source){const old=this.source;this.source=null;try{old.stop(ctx.currentTime+.2);}catch{}}return;}
 if(!this.source){const b=ctx.createBuffer(1,ctx.sampleRate*8,ctx.sampleRate);const a=b.getChannelData(0);let last=0;for(let i=0;i<a.length;i++){last=(last+.02*(Math.random()*2-1))/1.02;a[i]=last*3.5;}const src=ctx.createBufferSource();src.buffer=b;src.loop=true;src.connect(this.filter);src.start();this.source=src;}
 this.filter.frequency.setTargetAtTime(s.sound==='rain'?1700:330,ctx.currentTime,.1);this.gain.gain.setTargetAtTime(s.volume*.45,ctx.currentTime,.1);
 }
 dispose(){this.source?.stop();void this.ctx?.close();}
}
function Room({state,send}:{state:State;send:(c:Command)=>void}){
 const palette=selected(state);
 const desks=[{x:162,y:163},{x:362,y:163},{x:162,y:280},{x:362,y:280}];
 return <section className={'room '+state.lighting} aria-label={palette.name}>
 <svg viewBox="0 0 650 430" role="img" aria-label="Illustrated reading room with four wooden tables, bookshelves and tall windows">
 <defs><pattern id="floor" width="48" height="16" patternUnits="userSpaceOnUse"><rect width="48" height="16" fill={palette.floor}/><path d="M0 0H48 M24 0V16" stroke="#3d2e25" strokeWidth=".8"/></pattern><radialGradient id="glow"><stop stopColor="#ffe3a0" stopOpacity=".75"/><stop offset="1" stopColor="#efb45b" stopOpacity="0"/></radialGradient><linearGradient id="glass" x2="0" y2="1"><stop stopColor={palette.glass}/><stop offset="1" stopColor="#344b51"/></linearGradient></defs>
 <rect x="13" y="13" width="624" height="404" rx="8" fill="#382a21" stroke="#9b7750" strokeWidth="2"/><rect x="35" y="100" width="580" height="295" rx="3" fill="url(#floor)"/>
 {[92,260,428].map(x=><g key={x}><path d={'M'+x+' 96 V48 Q'+(x+46)+' 4 '+(x+92)+' 48 V96Z'} fill="url(#glass)" stroke="#ba9970" strokeWidth="5"/><path d={'M'+(x+46)+' 29 V96 M'+x+' 66 H'+(x+92)} stroke="#b4a184" strokeWidth="3"/><path d={'M'+(x+15)+' 40 l-10 24 M'+(x+68)+' 53 l-10 24'} stroke="#dce7e4" opacity=".22"/></g>)}
 {[40,535].map(x=><g key={x}><rect x={x} y="119" width="74" height="253" rx="3" fill="#30231b" stroke="#a27d55" strokeWidth="2"/>{Array.from({length:7},(_,j)=><g key={j}><rect x={x+6} y={130+j*34} width="62" height="26" fill="#1f1915"/>{Array.from({length:8},(_,k)=><rect key={k} x={x+9+k*7} y={135+j*34+(k%3)} width="5" height={20-k%3} fill={['#a48158','#68776a','#864d40','#bca37d'][k%4]}/>)}</g>)}</g>)}
 <rect x="288" y="126" width="74" height="249" rx="10" fill={palette.rug} stroke="#c99d73" strokeWidth="2"/><rect x="296" y="134" width="58" height="233" rx="7" fill="none" stroke="#b68c67" strokeDasharray="3 5"/>
 {desks.map((d,i)=><g key={i}><rect x={d.x} y={d.y} width="126" height="55" rx="8" fill="#34251e" opacity=".7" transform="translate(3 5)"/><rect x={d.x} y={d.y} width="126" height="55" rx="7" fill={palette.wood} stroke="#c39a65" strokeWidth="2"/>{[0,1].map(j=>{const n=i*2+j+1;const x=d.x+32+j*62;const active=state.seat===n;return <g key={n}><rect x={x-13} y={d.y+59} width="26" height="19" rx="5" fill={active?'#b99a62':'#4b3830'} stroke="#a27b57"/><circle cx={x} cy={d.y+19} r="34" fill="url(#glow)" opacity={active?(state.timer.status==='running'?1:.45):.08}/><path d={'M'+(x-10)+' '+(d.y+20)+' l5 -10 h10 l5 10Z'} fill={active?'#f7d696':'#b39567'}/><path d={'M'+x+' '+(d.y+20)+' v9 m-6 0 h12'} stroke="#3f3022" strokeWidth="2"/><rect x={x-9} y={d.y+34} width="18" height="12" rx="1" fill="#d7c4a2"/><text x={x} y={d.y+43} textAnchor="middle" fontSize="8" fill="#574437">{n}</text></g>;})}</g>)}
 <g transform="translate(306 359)"><ellipse cx="18" cy="10" rx="15" ry="8" fill="#bb9267"/><circle cx="7" cy="5" r="6" fill="#bb9267"/><path d="M2 3l1 -8 5 6 6 -5 0 9 M29 10q14 12 17 1" fill="#bb9267" stroke="#bb9267" strokeWidth="3" strokeLinecap="round"/></g>
 </svg>
 <div className="room-caption"><span>{palette.name.toUpperCase()}</span><span>Desk {state.seat} · Private library</span></div>
 <div className="seats" aria-label="Choose a desk">{Array.from({length:8},(_,i)=><button key={i} aria-pressed={state.seat===i+1} onClick={()=>send({type:'seat',seat:i+1})}>{i+1}</button>)}</div>
 </section>;
}
function App(){
 const [state,setState]=useState<State|null>(null),[error,setError]=useState(''),[now,setNow]=useState(Date.now()),[task,setTask]=useState(''),[minutes,setMinutes]=useState(25),[ghost,setGhost]=useState(false);
 const [shared,setShared]=useState<Summary|null>(null),[followRoom,setFollowRoom]=useState(true);
 useEffect(()=>{if(!isOverlay||!bridge)return;let live=true;
   const sync=()=>bridge.hosting.summary().then(s=>{if(live)setShared(s);}).catch(()=>{if(live)setShared(null);});
   void sync();const interval=setInterval(sync,1500);return()=>{live=false;clearInterval(interval);};
 },[]);
 const ref=useRef<State|null>(null),audio=useRef<Ambience|null>(null);
 const [notes,setNotes]=useState(''),[editing,setEditing]=useState<string|null>(null),[editText,setEditText]=useState(''),[notice,setNotice]=useState('');
 const adopt=(s:State)=>{if(!ref.current||ref.current.timer.duration!==s.timer.duration)setMinutes(s.timer.duration/60000);if(!ref.current)setNotes(s.notebook||'');ref.current=s;setState(s);};
 useEffect(()=>{let off:undefined|(()=>void);if(bridge){off=bridge.subscribe(adopt);bridge.get().then(adopt).catch(e=>setError(String(e)));}else{try{const raw=localStorage.getItem(storageKey);const s=raw?recover(JSON.parse(raw)):initialState();if(s.version!==1)throw Error('Unsupported local data');localStorage.setItem(storageKey,JSON.stringify(s));adopt(s);}catch(e){setError(String(e));}}
 const interval=setInterval(()=>{const n=Date.now();setNow(n);if(!bridge&&ref.current){const next=checkpoint(ref.current,n);if(next!==ref.current){try{localStorage.setItem(storageKey,JSON.stringify(next));adopt(next);}catch(e){setError(String(e));}}}},250);
 return()=>{off?.();clearInterval(interval);audio.current?.dispose();};},[]);
 useEffect(()=>{if(state&&!isOverlay)audio.current?.update(state);},[state]);
 function send(c:Command){setError('');if(bridge){void bridge.command(c).then(adopt).catch(e=>setError(String(e)));}else if(ref.current){try{const next=transition(ref.current,c,Date.now(),crypto.randomUUID());localStorage.setItem(storageKey,JSON.stringify(next));adopt(next);}catch(e){setError(String(e));}}}
 async function exportData(){
  try{if(bridge){if(await bridge.exportData())setNotice('Private library data exported.');}
  else if(ref.current){const blob=new Blob([JSON.stringify({exportedAt:new Date().toISOString(),state:ref.current},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='larp-library-export.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice('Private library export prepared.');}}
  catch(e){setError(String(e));}
 }
 async function replacePersonalData(state:State) {
  let next:State;
  if(bridge) next=await bridge.command({type:'restore',backup:{state}});
  else { next=transition(ref.current!,{type:'restore',backup:{state}},Date.now(),crypto.randomUUID()); localStorage.setItem(storageKey,JSON.stringify(next)); }
  adopt(next);setNotes(next.notebook||'');setEditing(null);setTask('');setMinutes(next.timer.duration/60000);
 }
 function audioOn(){audio.current??=new Ambience();void audio.current.activate().then(()=>{if(ref.current)audio.current?.update(ref.current);}).catch(e=>setError(String(e)));}
 function soundVolume(v:number){audioOn();send({type:'volume',volume:v});}
 if(!state)return <main className="loading" role="status">{error||'Opening your library…'}</main>;
 const t=state.timer,running=t.status==='running',busy=running||t.status==='paused',time=clock(remaining(t,now),t.mode==='stopwatch'),today=new Date(now).toDateString(),total=state.history.filter(h=>new Date(h.completedAt).toDateString()===today).reduce((n,h)=>n+h.duration,0),active=state.tasks.find(x=>!x.done);
 const action=running?'Pause':t.status==='paused'?'Resume':'Begin';
 if(isOverlay&&shared&&followRoom){
  const timer=shared.timer;
  return <div className="strip"><strong className="strip-time">{clock(timer.endsAt?Math.max(0,timer.endsAt-now):timer.remaining)}</strong><span className="strip-task">{shared.readers} in room · {timer.kind} · {timer.phase}</span><button onClick={()=>setFollowRoom(false)}>Personal</button><button aria-label="Open library" onClick={()=>void bridge?.open()}>↗</button></div>;
 }
 if(isOverlay)return <div className="strip"><span className={'lamp '+(running?'lit':'')} aria-hidden="true">✦</span><strong className="strip-time">{time}</strong><span className="strip-task" title={active?.text||'Personal focus'}>{error||active?.text||'Personal focus'}</span>{shared&&<button onClick={()=>setFollowRoom(true)}>Room</button>}<button onClick={()=>send({type:running?'pause':'start'})} title={action} aria-label={action}>{running?'Ⅱ':'▶'}</button>{active&&<button title="Complete current task" aria-label="Complete current task" onClick={()=>send({type:'toggleTask',id:active.id})}>✓</button>}<button title={ghost?'Disable click-through':'Enable click-through (Ctrl+Shift+G to restore)'} aria-label="Toggle click-through" onClick={()=>void bridge?.ghost().then(setGhost)}>◌</button><button title="Open library" aria-label="Open library" onClick={()=>void bridge?.open()}>↗</button></div>;
 return <main className="app"><header><div><div className="eyebrow">YOUR PRIVATE READING ROOM</div><h1>LARP the library <em>with your friends and coworkers</em></h1></div><div className="header-actions"><button onClick={()=>send({type:'minimal'})}>{state.minimal?'Illustrated room':'Minimal view'}</button>{bridge&&<><button onClick={()=>void bridge.overlay()}>Desk Strip ↗</button><button onClick={()=>void bridge.quit()}>Quit</button></>}</div></header>
 <div className="welcome"><div><p className="eyebrow">A PLACE TO DO GOOD WORK</p><h2>Settle in.</h2><p>Choose a desk, turn on a lamp, and give your attention to one thing.</p></div><span className="local"><span className="dot"/> Offline · Personal</span></div>
 {error&&<p className="error" role="alert">{error}</p>}{notice&&<p className="notice" role="status">{notice}</p>}
 <div className={'layout '+(state.minimal?'minimal':'')}>
 <div className="left">{bridge&&<HostPanel hosting={bridge.hosting}/>}{!state.minimal&&<Room state={state} send={send}/>}
 <section className="panel ambience"><div><p className="eyebrow">ATMOSPHERE</p><h3>Make yourself comfortable</h3></div><div className="controls"><label>Lighting<select value={state.lighting} onChange={e=>send({type:'lighting',lighting:e.target.value as State['lighting']})}><option value="morning">Morning</option><option value="evening">Evening</option><option value="midnight">Midnight</option></select></label><label>Sound<select value={state.sound} onChange={e=>send({type:'sound',sound:e.target.value as State['sound']})}><option value="rain">Rain-like noise</option><option value="brown">Brown noise</option></select></label><label>Volume<input aria-label="Ambient volume" type="range" min="0" max="1" step=".05" value={state.volume} onChange={e=>soundVolume(Number(e.target.value))}/></label><button onClick={()=>{if(state.volume){send({type:'volume',volume:0});}else soundVolume(.25);}}>{state.volume?'Mute':'Play'}</button>{state.volume>0&&<button onClick={audioOn}>Enable audio</button>}</div></section>
 <section className="panel history"><div><p className="eyebrow">LIBRARY CARD</p><h3>Today’s quiet work</h3></div><strong>{Math.floor(total/60000)} <small>min focused</small></strong><span>{state.history.filter(h=>new Date(h.completedAt).toDateString()===today).length} sessions</span></section>
 <details className="panel"><summary>Recent focus sessions</summary>{state.history.length ? <ol>{state.history.slice(-20).reverse().map(h=><li key={h.id}>{new Date(h.completedAt).toLocaleString()} · {clock(h.duration)} · {h.mode}</li>)}</ol> : <p>Your completed focus sessions will appear here.</p>}</details>
 <section className="panel notebook"><p className="eyebrow">PRIVATE NOTEBOOK</p><h3>Notes from your desk</h3><textarea aria-label="Private notes" value={notes} maxLength={20000} onChange={e=>setNotes(e.target.value)} placeholder="Ideas, reflections, and things to remember…" rows={5}/><div className="notebook-actions"><button disabled={notes===(state.notebook||'')} onClick={()=>send({type:'notebook',text:notes})}>Save notes</button></div><p className="hint">Only saved notes are included in an export. Nothing is sent to a server.</p></section>
 <Collection state={state} send={send}/>
 <PersonalData replace={replacePersonalData} exportData={exportData}/>
 </div><aside><section className="panel timer"><p className="eyebrow">YOUR FOCUS SESSION</p><div className="modes">{(['focus','break','stopwatch'] as Mode[]).map(mode=><button key={mode} disabled={busy} aria-pressed={t.mode===mode} onClick={()=>{const m=mode==='break'?5:25;setMinutes(m);send({type:'mode',mode,minutes:m});}}>{mode}</button>)}</div><div className="time" role="timer" aria-label={time}>{time}</div><p className="timer-status">{t.status==='completed'?'Session complete. Well done.':running?'The lamp is on.':t.status==='paused'?'Take your time.':'Ready when you are.'}</p>{t.mode!=='stopwatch'&&<div className="presets" aria-label="Focus presets">{[15,25,50].map(value=><button key={value} disabled={busy} aria-pressed={t.mode==='focus' && t.duration===value*60000} onClick={()=>send({type:'mode',mode:'focus',minutes:value})}>{value} min</button>)}</div>}{t.mode!=='stopwatch'&&<label className="duration">Minutes <input type="number" min="1" max="240" value={minutes} disabled={busy} onChange={e=>setMinutes(Number(e.target.value))}/><button disabled={busy} onClick={()=>send({type:'mode',mode:t.mode,minutes})}>Set</button></label>}<button className="primary" onClick={()=>send({type:running?'pause':'start'})}>{action} {t.mode==='stopwatch'?'stopwatch':t.mode}</button><div className="timer-secondary"><button disabled={!busy} onClick={()=>send({type:'finish'})}>Finish session</button><button onClick={()=>send({type:'reset'})}>Reset</button></div></section>
 <section className="panel tasks"><p className="eyebrow">CHECKOUT SLIP</p><h3>What will you work on?</h3><form onSubmit={e=>{e.preventDefault();if(task.trim()){send({type:'addTask',text:task});setTask('');}}}><input aria-label="New task" value={task} maxLength={160} onChange={e=>setTask(e.target.value)} placeholder="Write an intention…"/><button type="submit" disabled={!task.trim()}>Add</button></form>{state.tasks.length===0&&<p className="hint">One small intention is enough.</p>}<ul>{state.tasks.map(x=><li key={x.id}><label><input type="checkbox" checked={x.done} onChange={()=>send({type:'toggleTask',id:x.id})}/><span className={x.done?'done':''}>{x.text}</span></label><button aria-label={'Edit '+x.text} onClick={()=>{setEditing(x.id);setEditText(x.text);}}>Edit</button><button aria-label={'Delete '+x.text} onClick={()=>send({type:'deleteTask',id:x.id})}>×</button></li>)}</ul>{editing&&<form onSubmit={e=>{e.preventDefault();send({type:'editTask',id:editing,text:editText});setEditing(null);}}><input aria-label="Edit task" maxLength={160} value={editText} onChange={e=>setEditText(e.target.value)}/><button disabled={!editText.trim()}>Save</button><button type="button" onClick={()=>setEditing(null)}>Cancel</button></form>}<p className="hint">Your tasks and progress stay on this device.</p></section></aside></div>
 <footer><span>Personal library · Saved on this device</span><span>{bridge?'Close to tray · Ctrl+Shift+O: Desk Strip · Ctrl+Shift+G: restore click-through':'Browser preview · Native Desk Strip requires the desktop app'}</span></footer></main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
