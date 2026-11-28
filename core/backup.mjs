import { readCollection } from './rooms.mjs';
import { MAX_DURATION, recover } from './focus.mjs';

const integer = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;
const identifier = value => typeof value === 'string' && value.length > 0 && value.length <= 128;
const timestamp = value => integer(value, 0, 8640000000000000);

function requireValid(condition) {
  if (!condition) throw Error('This file does not contain a valid version 1 personal library backup.');
}

function mapUnique(items, read) {
  const ids = new Set();
  return items.map(item => {
    requireValid(item && identifier(item.id) && !ids.has(item.id));
    ids.add(item.id);
    return read(item);
  });
}

export function restoreBackup(backup) {
  const s = backup?.state;
  requireValid(s?.version === 1 && Array.isArray(s.tasks) && s.tasks.length <= 30 && Array.isArray(s.history));
  requireValid(typeof (s.notebook ?? '') === 'string' && (s.notebook ?? '').length <= 20000);
  requireValid(integer(s.seat, 1, 8) && ['morning','evening','midnight'].includes(s.lighting));
  requireValid(typeof s.minimal === 'boolean' && ['rain','brown'].includes(s.sound));
  requireValid(Number.isFinite(s.volume) && s.volume >= 0 && s.volume <= 1);
  const t = s.timer;
  requireValid(t && ['focus','break','stopwatch'].includes(t.mode) && ['idle','paused','running','completed'].includes(t.status));
  requireValid(integer(t.duration, 60000, MAX_DURATION) && t.duration % 60000 === 0);
  requireValid(integer(t.elapsed, 0, t.mode === 'stopwatch' ? MAX_DURATION : t.duration));
  requireValid(t.status === 'idle' ? t.id === null && t.elapsed === 0 : identifier(t.id));
  requireValid(t.status === 'running' ? timestamp(t.startedAt) : t.startedAt === null);
  const tasks = mapUnique(s.tasks, ({id,text,done}) => {
    requireValid(typeof text === 'string' && text.trim() && text.length <= 160 && typeof done === 'boolean');
    return {id,text,done};
  });
  const history = mapUnique(s.history, ({id,mode,duration,completedAt,room}) => {
    requireValid(['focus','stopwatch'].includes(mode) && integer(duration,1,MAX_DURATION) && timestamp(completedAt));
    requireValid(t.status === 'completed' || id !== t.id);
    requireValid(room===undefined || (typeof room==='string' && room.length<=80));
    return {id,mode,duration,completedAt,...(room?{room}:{})};
  });
  const timer = {id:t.id, mode:t.mode, status:t.status, duration:t.duration, elapsed:t.elapsed, startedAt:t.startedAt};
  return recover({version:1,...readCollection(s), timer, tasks, history, notebook:s.notebook ?? '', seat:s.seat,
    lighting:s.lighting, minimal:s.minimal, sound:s.sound, volume:s.volume});
}
