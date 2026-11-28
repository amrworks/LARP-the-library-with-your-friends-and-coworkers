import React,{useState} from 'react';
import {available,builtins,selected,validatePack} from '../core/rooms.mjs';
import type {State,Command} from '../core/focus.mjs';

export function Collection({state,send}:{state:State;send:(cmd:Command)=>void}){
 const [problem,setProblem]=useState('');
 const current=selected(state);
 function download(){
  const url=URL.createObjectURL(new Blob([JSON.stringify(current,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download=current.id+'.room.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 const stamps=new Map<string,number>();
 for(const entry of state.history){const name=entry.room||builtins[0].name;stamps.set(name,(stamps.get(name)||0)+entry.duration);}
 return <details className="panel host-panel"><summary>Rooms and library passport</summary>
 <label>Reading room<select value={current.id} onChange={e=>send({type:'room',id:e.target.value})}>{available(state).map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select></label>
 <p>{current.author} · {current.license}</p>
 <div className="notebook-actions"><button onClick={download}>Export room palette</button>{!builtins.some(b=>b.id===current.id)&&<button onClick={()=>send({type:'removePack',id:current.id})}>Remove palette</button>}</div>
 <label>Import room palette <input type="file" accept=".json,application/json" onChange={async e=>{
  const f=e.target.files?.[0];e.target.value='';if(!f)return;
  try{if(f.size>8192)throw Error('Choose a room palette under 8 KB.');const pack=validatePack(JSON.parse(await f.text()));send({type:'importPack',pack});setProblem('');}catch(error){setProblem(String(error));}
 }}/></label><p role="status">{problem}</p>
 <h3>Passport</h3>{stamps.size?<ul>{Array.from(stamps,([name,duration])=><li key={name}>{name} · {Math.floor(duration/60000)} focus min</li>)}</ul>:<p>Finish a focus session to collect your first room stamp.</p>}</details>;
}
