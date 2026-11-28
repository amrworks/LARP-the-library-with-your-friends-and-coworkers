import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {once} from 'node:events';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

async function launch(database){
  const child=spawn(process.execPath,['desktop/room/worker.cjs'],{env:{...process.env,PORT:'0',ROOM_BIND:'127.0.0.1',ROOM_DB:database,ROOM_ORIGIN:''},stdio:['ignore','pipe','pipe']});
  const lines=createInterface({input:child.stdout});
  const timer=setTimeout(()=>child.kill(),8000);
  try{
    for await(const line of lines){
      if(line.startsWith('Private host link:')){
        const link=new URL(line.slice('Private host link:'.length).trim());
        async function post(route,data,token=''){
          const r=await fetch(link.origin+route,{method:'POST',headers:{origin:link.origin,'content-type':'application/json',authorization:'Bearer '+token},body:JSON.stringify(data)});
          assert.equal(r.status,200);return r.json();
        }
        const owner=await post('/join',{key:link.hash.slice(1),name:'Host'});
        return {state:owner.state,action:data=>post('/action',data,owner.token),stop:async()=>{const ended=once(child,'exit');child.kill();await ended;}};
      }
    }
    throw Error('Dedicated host did not start.');
  }catch(error){child.kill();throw error;}finally{clearTimeout(timer);lines.close();}
}
test('dedicated room recovers the board and clears memberships after restart',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'larp-room-'));
  let host;
  try{
    host=await launch(join(dir,'shared.db'));
    await host.action({type:'post',id:'reading',text:'Chapter two'});
    await host.stop();host=null;
    host=await launch(join(dir,'shared.db'));
    assert.equal(host.state.board[0].text,'Chapter two');
    assert.equal(host.state.members.length,1);
  }finally{if(host)await host.stop();await rm(dir,{recursive:true,force:true});}
});
