const os=require('node:os');
const path=require('node:path');
function addresses() {
  const choices=[{address:'127.0.0.1',label:'This computer only'}];
  for(const [name,interfaces] of Object.entries(os.networkInterfaces())){
    for(const i of interfaces||[]){
      if(i.family==='IPv4' && !i.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(i.address)){
        choices.push({address:i.address,label:name+' · '+i.address});
      }
    }
  }
  return choices;
}

function registerHosting({ipcMain,guard,utilityProcess,shell,folder}){
  let child=null, links=null, pending=false;
  function status(){return {addresses:addresses(),summary:links?.summary??null,invite:links?.invite||'',hosting:!!links};}
  function stop(){const previous=child;child=null;links=null;previous?.kill();}
  ipcMain.handle('room:status',guard(status));
  ipcMain.handle('room:start',guard(async options=>{
    if(child||pending)throw Error('A library is already open.');
    if(!addresses().some(i=>i.address===options?.address))throw Error('Select an available private interface.');
    if(typeof options.name!=='string'||!options.name.trim()||options.name.length>60)throw Error('Choose a room name of 1–60 characters.');
    if(!['Friends','Study group','Classroom','Team'].includes(options.preset))throw Error('Choose a workspace.');
    pending=true;
    try{
      const worker=utilityProcess.fork(path.join(__dirname,'room','worker.cjs'));
      child=worker;
      links=await new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>reject(Error('Room startup timed out.')),10000);
        worker.on('message',data=>{
          if(data.summary && !data.host){if(child===worker && links)links.summary=data.summary;return;}
          if(data.updatedInvite){if(child===worker && links)links.invite=data.updatedInvite;return;}
          clearTimeout(timeout);
          if(data.error)reject(Error(data.error));
          else resolve(data);
        });
        worker.once('exit',()=>{clearTimeout(timeout);if(child===worker){child=null;links=null;}reject(Error('Room closed.'));});
        worker.postMessage({name:options.name.trim(),preset:options.preset,address:options.address,database:path.join(folder,'shared-room.db')});
      });
      return status();
    }catch(error){stop();throw error;}finally{pending=false;}
  }));
  ipcMain.handle('room:summary',guard(()=>links?.summary??null));
  ipcMain.handle('room:copy',guard(()=>{if(!links)throw Error('Room closed.');require('electron').clipboard.writeText(links.invite);}));
  ipcMain.handle('room:open',guard(()=>{if(!links)throw Error('Open a shared library first.');return shell.openExternal(links.host);}));
  ipcMain.handle('room:stop',guard(()=>{stop();return status();}));
  return {stop,hostLink:()=>links?.host,active:()=>!!links};
}
module.exports={registerHosting};
