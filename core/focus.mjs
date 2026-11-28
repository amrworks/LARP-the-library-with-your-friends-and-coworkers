import {original,selected,available,readCollection} from './rooms.mjs';
import { restoreBackup } from './backup.mjs';
// Pure, deterministic domain transitions. The caller supplies timestamps.
export const MAX_DURATION = 240 * 60 * 1000;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
export function initialState() {
  return {version:1,packs:[],activeRoom:original.id, timer:{mode:'focus',status:'idle',duration:25*60000,elapsed:0,startedAt:null,id:null},tasks:[],history:[],notebook:'',seat:1,lighting:'evening',volume:0,sound:'rain',minimal:false};
}
export function elapsed(timer, now) {
  const running = timer.status === 'running' && timer.startedAt !== null ? Math.max(0, now-timer.startedAt) : 0;
  return Math.min(timer.mode === 'stopwatch' ? MAX_DURATION : timer.duration, timer.elapsed + running);
}
export function remaining(timer, now) {
  return timer.mode === 'stopwatch' ? elapsed(timer,now) : Math.max(0,timer.duration-elapsed(timer,now));
}
export function complete(state, now) {
  const t=state.timer;
  if(t.status!=='running' && t.status!=='paused') return state;
  const duration=elapsed(t,now);
  const history=t.mode==='break'||duration===0||state.history.some(h=>h.id===t.id) ? state.history : [...state.history,{id:t.id,mode:t.mode,duration,completedAt:now,room:selected(state).name}];
  return {...state,history,timer:{...t,status:'completed',elapsed:duration,startedAt:null}};
}
export function tick(state,now) {
  return state.timer.status==='running' && elapsed(state.timer,now)>=(state.timer.mode==='stopwatch'?MAX_DURATION:state.timer.duration) ? complete(state,now) : state;
}
export function checkpoint(state,now){
  const next=tick(state,now);
  if(next!==state||next.timer.status!=='running'||now-next.timer.startedAt<30000) return next;
  return {...next,timer:{...next.timer,elapsed:elapsed(next.timer,now),startedAt:now}};
}
export function recover(state) {
  // Unknown elapsed time across an unexpected exit is never credited.
  return state.timer.status==='running' ? {...state,timer:{...state.timer,status:'paused',startedAt:null}} : state;
}
export function transition(state, cmd, now, id) {
  if(!cmd || typeof cmd.type!=='string') throw Error('Invalid command');
  state=tick(state,now);
  const t=state.timer;
  switch(cmd.type){
    case 'room':
      if(!available(state).some(p=>p.id===cmd.id))throw Error('Choose an available room.');
      return {...state,activeRoom:cmd.id};
    case 'importPack':
      return {...state,...readCollection({packs:[...(state.packs||[]),cmd.pack],activeRoom:cmd.pack?.id})};
    case 'removePack': {
      const packs=(state.packs||[]).filter(p=>p.id!==cmd.id);
      return {...state,packs,activeRoom:state.activeRoom===cmd.id?original.id:state.activeRoom};
    }
    case 'restore': return restoreBackup(cmd.backup);
    case 'start':
      if(t.status==='running') return state;
      if(t.status==='paused') return {...state,timer:{...t,status:'running',startedAt:now}};
      return {...state,timer:{...t,status:'running',elapsed:0,startedAt:now,id}};
    case 'toggle':
      if(t.status==='running') return {...state,timer:{...t,elapsed:elapsed(t,now),status:'paused',startedAt:null}};
      if(t.status==='paused') return {...state,timer:{...t,status:'running',startedAt:now}};
      return {...state,timer:{...t,status:'running',elapsed:0,startedAt:now,id}};
    case 'pause':
      return t.status==='running'?{...state,timer:{...t,elapsed:elapsed(t,now),status:'paused',startedAt:null}}:state;
    case 'finish': return complete(state,now);
    case 'reset': return {...state,timer:{...t,status:'idle',elapsed:0,startedAt:null,id:null}};
    case 'mode': {
      if(t.status==='running'||t.status==='paused') throw Error('Finish or reset the current session first.');
      if(!['focus','break','stopwatch'].includes(cmd.mode)) throw Error('Unknown timer mode');
      const minutes=Number(cmd.minutes);
      if(!Number.isInteger(minutes)||minutes<1||minutes>240) throw Error('Choose 1–240 minutes');
      return {...state,timer:{mode:cmd.mode,status:'idle',duration:minutes*60000,elapsed:0,startedAt:null,id:null}};
    }
    case 'addTask': {
      const text=typeof cmd.text==='string'?cmd.text.trim():'';
      if(!text||text.length>160||state.tasks.length>=30) throw Error('Enter a task of 1–160 characters (maximum 30 tasks).');
      return {...state,tasks:[...state.tasks,{id,text,done:false}]};
    }
    case 'editTask': {
      const text=typeof cmd.text==='string'?cmd.text.trim():'';
      if(!text||text.length>160) throw Error('Enter a task of 1–160 characters.');
      return {...state,tasks:state.tasks.map(x=>x.id===cmd.id?{...x,text}:x)};
    }
    case 'notebook':
      if(typeof cmd.text!=='string'||cmd.text.length>20000) throw Error('Notes must be at most 20,000 characters.');
      return {...state,notebook:cmd.text};
    case 'toggleTask': return {...state,tasks:state.tasks.map(x=>x.id===cmd.id?{...x,done:!x.done}:x)};
    case 'deleteTask': return {...state,tasks:state.tasks.filter(x=>x.id!==cmd.id)};
    case 'seat':
      if(!Number.isInteger(cmd.seat)||cmd.seat<1||cmd.seat>8) throw Error('Invalid seat');
      return {...state,seat:cmd.seat};
    case 'lighting':
      if(!['morning','evening','midnight'].includes(cmd.lighting)) throw Error('Invalid lighting');
      return {...state,lighting:cmd.lighting};
    case 'volume':
      if(typeof cmd.volume!=='number'||!Number.isFinite(cmd.volume)) throw Error('Invalid volume');
      return {...state,volume:clamp(cmd.volume,0,1)};
    case 'sound':
      if(!['rain','brown'].includes(cmd.sound)) throw Error('Invalid sound');
      return {...state,sound:cmd.sound};
    case 'minimal': return {...state,minimal:!state.minimal};
    default: throw Error('Unknown command');
  }
}
