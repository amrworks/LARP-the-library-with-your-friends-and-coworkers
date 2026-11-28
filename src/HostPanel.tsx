import React,{useEffect,useState} from 'react';
export type Summary={name:string;preset:string;readers:number;timer:{phase:string;kind:string;endsAt:number;remaining:number}};
type RoomStatus={summary:Summary|null;addresses:{address:string;label:string}[];invite:string;hosting:boolean};
export interface Hosting {
 summary:()=>Promise<Summary|null>;copy:()=>Promise<void>;status:()=>Promise<RoomStatus>;
 start:(options:{name:string;preset:string;address:string})=>Promise<RoomStatus>;
 open:()=>Promise<void>;stop:()=>Promise<RoomStatus>;
}
export function HostPanel({hosting}:{hosting:Hosting}){
 const [room,setRoom]=useState<RoomStatus|null>(null),[address,setAddress]=useState(''),[name,setName]=useState('The Old Reading Room');
 const [preset,setPreset]=useState('Friends'),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[confirm,setConfirm]=useState(false);
 useEffect(()=>{let live=true;async function refresh(){try{const result=await hosting.status();if(live){setRoom(result);setAddress(old=>old||result.addresses.find(i=>i.address!=='127.0.0.1')?.address||'127.0.0.1');}}catch(e){if(live)setMessage(String(e));}}
 void refresh();const id=setInterval(refresh,5000);return()=>{live=false;clearInterval(id);};},[hosting]);
 async function perform(fn:()=>Promise<void>){setBusy(true);setMessage('');try{await fn();}catch(e){setMessage(String(e));}finally{setBusy(false);}}
 return <details className="panel host-panel" open={room?.hosting||undefined}><summary>Work together</summary>
 {room?.hosting?<><h3>{room.summary?.name||name}</h3><p>{room.summary?.readers||0} in the library · {room.summary?.timer.phase||'Ready'}</p><label>Guest invitation<input readOnly value={room.invite} onFocus={e=>e.target.select()}/></label>
 <div className="notebook-actions"><button disabled={busy} onClick={()=>perform(async()=>{await hosting.copy();setMessage('Guest invitation copied.');})}>Copy guest link</button>
 <button disabled={busy} onClick={()=>perform(hosting.open)}>Enter as host ↗</button><button onClick={()=>setConfirm(true)}>Close room</button></div>
 {confirm&&<div><p>Disconnect everyone and close this room? Board notes are saved.</p><button onClick={()=>perform(async()=>{setRoom(await hosting.stop());setConfirm(false);})}>Disconnect and close</button> <button onClick={()=>setConfirm(false)}>Keep open</button></div>}</>:
 <form onSubmit={e=>{e.preventDefault();void perform(async()=>{setRoom(await hosting.start({name,preset,address}));});}}><label>Room name<input maxLength={60} required value={name} onChange={e=>setName(e.target.value)}/></label>
 <label>Workspace<select value={preset} onChange={e=>setPreset(e.target.value)}>{['Friends','Study group','Classroom','Team'].map(x=><option key={x}>{x}</option>)}</select></label>
 <label>Network<select value={address} onChange={e=>setAddress(e.target.value)}>{room?.addresses.map(a=><option key={a.address} value={a.address}>{a.label}</option>)}</select></label>
 <p>{address==='127.0.0.1'?'Only browsers on this computer can join.':'Guests on this trusted private network can join by invitation. LAN traffic uses HTTP. Keep this app open while hosting.'}</p><button disabled={busy||!address}>Open shared library</button></form>}
 <p role="status">{message}</p></details>;
}
