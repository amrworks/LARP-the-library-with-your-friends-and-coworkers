import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,transition} from '../core/focus.mjs';
import {original} from '../core/rooms.mjs';
test('room palettes, passport and legacy libraries survive backup and removal',()=>{
  const pack={...original,id:'my-desk',name:'My desk'};
  let s=transition(initialState(),{type:'importPack',pack},0,'1');
  s=transition(s,{type:'start'},1,'focus');
  s=transition(s,{type:'finish'},1001,'2');
  s=transition(initialState(),{type:'restore',backup:{state:s}},1002,'3');
  assert.equal(s.history[0].room,'My desk');
  assert.equal(s.packs[0].name,'My desk');
  s=transition(s,{type:'removePack',id:pack.id},1003,'4');
  assert.equal(s.activeRoom,original.id);
  assert.equal(s.history[0].room,'My desk');
  assert.throws(()=>transition(s,{type:'importPack',pack:{...pack,wood:'invalid color'}},0,'5'));
  const legacy=initialState();delete legacy.activeRoom;delete legacy.packs;
  assert.deepEqual(transition(s,{type:'restore',backup:{state:legacy}},0,'6'),initialState());
});
