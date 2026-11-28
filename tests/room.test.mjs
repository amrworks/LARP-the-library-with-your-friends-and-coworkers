import test from 'node:test';
import assert from 'node:assert/strict';
import backend from '../desktop/room/server.cjs';

async function library(t) {
  const room=await backend.createRoom();
  t.after(()=>room.close());
  async function post(path,data,token=''){
    const r=await fetch(room.origin+path,{method:'POST',headers:{origin:room.origin,'content-type':'application/json',authorization:'Bearer '+token},body:JSON.stringify(data)});
    return {status:r.status,data:await r.json()};
  }
  const join=async(link,name)=>(await post('/join',{key:new URL(link).hash.slice(1),name})).data;
  const host=await join(room.host,'Jules'), guest=await join(room.invite,'Sam');
  return {room,post,join,host,guest};
}
test('two readers share desks and reconnect to one server clock',async t=>{
  const {post,host,guest}=await library(t);
  const claim=await Promise.all([host,guest].map(m=>post('/action',{type:'seat',seat:3},m.token)));
  assert.deepEqual(claim.map(r=>r.status).sort(),[200,409]);
  const start=await post('/action',{type:'start',kind:'Focus',minutes:15},host.token);
  const state=await post('/state',{},guest.token);
  assert.equal(state.data.timer.endsAt,start.data.timer.endsAt);
  assert.equal(state.data.members.filter(m=>m.seat===3).length,1);
  assert.equal((await post('/action',{type:'pause'},guest.token)).status,403);
  assert.equal((await post('/action',{type:'pause'},host.token)).data.timer.phase,'Paused');
  assert.equal((await post('/action',{type:'resume'},host.token)).data.timer.phase,'Running');
  assert.equal((await post('/action',{type:'finish'},host.token)).data.timer.phase,'Finished');
});
test('host notices are shared once and guests can leave and rejoin',async t=>{
  const {room,post,join,host,guest}=await library(t);
  const note={type:'post',id:'first',text:'Meet for a break at ten.'};
  await post('/action',note,host.token);await post('/action',note,host.token);
  assert.equal((await post('/state',{},guest.token)).data.board.length,1);
  const replaced=await post('/action',{type:'invite'},host.token);
  assert.ok((await join(room.invite,'Late')).error);
  assert.ok((await join(replaced.data.invite,'Another')).token);
  await post('/action',{type:'leave'},guest.token);
  assert.equal((await post('/state',{},guest.token)).status,401);
  assert.equal((await post('/state',{},host.token)).data.members.length,2);
});
test('board supports schedules and HTTPS resources; encouragement requires opt-in',async t=>{
  const {post,host,guest}=await library(t);
  const action=(data,member=host)=>post('/action',data,member.token);
  await action({type:'post',id:'agenda',text:'Study break',kind:'session',startsAt:Date.now()+3600000});
  await action({type:'post',id:'book',text:'Reading list',kind:'resource',url:'https://example.com/book'});
  const snapshot=(await post('/state',{},guest.token)).data;
  assert.equal(snapshot.board[1].url,'https://example.com/book');
  assert.ok(snapshot.board[0].startsAt>Date.now());
  assert.equal((await action({type:'cheer',id:guest.state.me})).status,400);
  await action({type:'acceptCheers',enabled:true},guest);
  await action({type:'cheer',id:guest.state.me});
  assert.equal((await post('/state',{},guest.token)).data.cheers,1);
});
test('50 connected readers see the same board and eight unique desks',async t=>{
  const {join,room,post,host,guest}=await library(t);
  const others=await Promise.all(Array.from({length:48},(_,i)=>join(room.invite,'Reader '+i)));
  const members=[host,guest,...others];
  const claims=await Promise.all(members.map((m,i)=>post('/action',{type:'seat',seat:(i%8)+1},m.token)));
  assert.equal(claims.filter(r=>r.status===200).length,8);
  await post('/action',{type:'post',id:'plan',text:'Read quietly.'},host.token);
  const snapshots=await Promise.all(members.map(m=>post('/state',{},m.token)));
  for(const r of snapshots){
    assert.equal(r.data.board.length,1);
    assert.equal(r.data.members.length,50);
    assert.equal(new Set(r.data.members.map(m=>m.seat).filter(Boolean)).size,8);
  }
});
