// Pure, deterministic domain transitions. The caller supplies timestamps.
export const MAX_DURATION = 240 * 60 * 1000;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
export function initialState() {
  return {version:1, timer:{mode:'focus',status:'idle',duration:25*60000,elapsed:0,startedAt:null,id:null},tasks:[],history:[],seat:1,lighting:'evening',volume:0,sound:'rain',minimal:false};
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
  const history=t.mode==='break'||duration===0||state.history.some(h=>h.id===t.id) ? state.history : [...state.history,{id:t.id,mode:t.mode,duration,completedAt:now}];
  return {...state,history,timer:{...t,status:'completed',elapsed:duration,startedAt:null}};
}
export function tick(state,now) {
  return state.timer.status==='running' && elapsed(state.timer,now)>=(state.timer.mode==='stopwatch'?MAX_DURATION:state.timer.duration) ? complete(state,now) : state;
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
