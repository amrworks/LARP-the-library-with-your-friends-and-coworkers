const assert=require('node:assert/strict');

async function smokeRoom({main,BrowserWindow,script,hosting}) {
  const start=()=>script(main,"window.library.hosting.start({name:'Test library',address:'127.0.0.1',preset:'Classroom'})");
  const stop=()=>script(main,'window.library.hosting.stop()');
  const guest=new BrowserWindow({show:false,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,partition:'room-smoke'}});
  const host=new BrowserWindow({show:false,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,partition:'host-smoke'}});
  try{
    const {invite}=await start();
    await guest.loadURL(invite);
    await host.loadURL(hosting.hostLink());
    await script(host,"document.querySelector('#join input').value='Librarian';document.querySelector('#join').requestSubmit()");
    await script(guest,"document.querySelector('#join input').value='Reader';document.querySelector('#join').requestSubmit()");
    async function visible(condition,window=guest) {
      for(let i=0;i<60;i++){
        if(await script(window,condition))return;
        await new Promise(resolve=>setTimeout(resolve,100));
      }
      throw Error('Guest view did not reach '+condition+': '+await script(guest,"document.body.innerText"));
    }
    await visible("!document.getElementById('room').hidden");
    assert.equal(await script(guest,"document.getElementById('board-heading').textContent"),'Class assignments');
    await script(guest,"document.querySelector('#seats button').click()");
    await visible("document.querySelector('#seats button').getAttribute('aria-pressed')==='true'");
    await visible("!document.getElementById('facilitator').hidden",host);
    await script(host,"document.getElementById('start').click()");
    await visible("document.getElementById('phase').textContent.includes('Running')");
    await script(host,"document.querySelector('#post input[name=text]').value='Read chapter 3';document.querySelector('#post').requestSubmit()");
    await visible("document.getElementById('board').innerText.includes('Read chapter 3')");
    assert.equal(await script(guest,"typeof window.library"),'undefined');
    await script(guest,"document.getElementById('leave').click()");
    await visible("!document.getElementById('arrival').hidden");
  } finally {host.destroy();guest.destroy();await stop();}
}
module.exports={smokeRoom};
