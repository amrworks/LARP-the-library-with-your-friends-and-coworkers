import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,transition,checkpoint} from '../core/focus.mjs';
const restore = state => transition(initialState(), {type:'restore',backup:{state}},0,'test');

test('a backup restores private content and pauses at the last confirmed checkpoint',()=>{
  let state=transition(initialState(),{type:'addTask',text:'Read'},0,'book');
  state=transition(state,{type:'notebook',text:'Notes'},0,'note');
  state=transition(state,{type:'toggle'},1000,'session');
  state=checkpoint(state,31000);
  const restored=restore(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(restored.tasks,state.tasks);
  assert.equal(restored.notebook,'Notes');
  assert.equal(restored.timer.status,'paused');
  assert.equal(restored.timer.elapsed,30000);
  assert.equal(restored.timer.startedAt,null);
});

test('legacy exports without notes restore with an empty notebook',()=>{
  const state=initialState();
  delete state.notebook;
  assert.deepEqual(restore(state),initialState());
});

test('invalid backups fail before changing the existing library',()=>{
  const original=initialState();
  const task={id:'book',text:'Read',done:false};
  for(const invalid of [{version:2},{seat:0},{tasks:[task,task]},{timer:{...original.timer,status:'running'}},
    {history:[{id:'a',mode:'focus',duration:-1,completedAt:0}]},{notebook:'x'.repeat(20001)}]) {
    assert.throws(()=>transition(original,{type:'restore',backup:{state:{...original,...invalid}}},0,'test'));
    assert.deepEqual(original,initialState());
  }
});
