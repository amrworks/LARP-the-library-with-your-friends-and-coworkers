const {app,BrowserWindow,Tray,Menu,globalShortcut,ipcMain,utilityProcess,nativeImage,screen,powerMonitor,dialog}=require('electron');
const path=require('node:path');
const fs=require('node:fs');
const {randomUUID}=require('node:crypto');
const {pathToFileURL}=require('node:url');
const icon=nativeImage.createFromBuffer(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAx0lEQVR4nGNgGGDAiEvCVF3uPzUtOn3zEVa7MASpbTEhhzDR03JsdjDhkqCXI5jwKaQHYGJgoK/vYQBmJwupGhe2uBNUE1+zk2jzSIoCYiwnRR3JDqAFINoBpPiKFPVDIwRI9T0p+gZ/CJDre2L1D+4QoNT3xJjDyMBAflGMbDAppR8MnL75iHFwR8GoA0YdQA9AdDYkp0wglDWJzoY0r4xwdRpggJxChpA+mJ1wi+ndMIU5gAldgJ6WoziAXo5At2PAO6cDDgAO8U1xMmugUwAAAABJRU5ErkJggg==','base64'));
let main,overlay,tray,worker,quitting=false,ghost=false,ready=false,latest;
const pending=new Map();
const page=path.join(__dirname,'../dist/index.html');
const allowed=pathToFileURL(page).href;
let hosting;
let folder;
const smoke=process.argv.includes('--smoke-test');
const smokeRestore=process.argv.includes('--smoke-restore');
const smokeMode=smoke||smokeRestore;
if(smokeMode) app.setPath('userData',path.resolve(process.env.LARP_SMOKE_DATA||path.join(app.getPath('temp'),'larp-smoke-'+process.pid)));
function request(command){
 if(!worker||!ready) return Promise.reject(Error('Local data service is unavailable.'));
 return new Promise((resolve,reject)=>{
  const requestId=randomUUID();
  const timeout=setTimeout(()=>{pending.delete(requestId);reject(Error('Local data service did not respond.'));},5000);
  pending.set(requestId,{resolve,reject,timeout});worker.postMessage({requestId,command});
 });
}
function sendState(state){latest=state;for(const w of [main,overlay])if(w&&!w.isDestroyed())w.webContents.send('library:state',state);}
function startStorage(){
 return new Promise((resolve,reject)=>{
  worker=utilityProcess.fork(path.join(__dirname,'storage.cjs'),[path.join(folder,'library.db')]);
  const timer=setTimeout(()=>reject(Error('Local data service startup timed out.')),10000);
  worker.on('message',m=>{
   if(m.kind==='ready'){clearTimeout(timer);ready=true;sendState(m.state);resolve();}
   else if(m.kind==='state')sendState(m.state);
   else if(m.kind==='reply'){const p=pending.get(m.requestId);if(!p)return;clearTimeout(p.timeout);pending.delete(m.requestId);m.error?p.reject(Error(m.error)):p.resolve(m.state);}
   else if(m.kind==='fatal'){clearTimeout(timer);reject(Error(m.error));}
   else if(m.kind==='error')console.error(m.error);
  });
  worker.on('exit',()=>{ready=false;clearTimeout(timer);reject(Error('Local data service stopped.'));for(const p of pending.values()){clearTimeout(p.timeout);p.reject(Error('Local data service stopped.'));}pending.clear();if(!quitting&&main)dialog.showErrorBox('Library storage stopped','Your saved data is preserved. Quit and restart the application.');});
 });
}
function secure(w){
 w.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 w.webContents.on('will-navigate',e=>e.preventDefault());
 w.webContents.session.setPermissionRequestHandler((_wc,_permission,callback)=>callback(false));
}
function trusted(e){return [main,overlay].some(w=>w&&!w.isDestroyed()&&e.sender===w.webContents&&e.senderFrame===w.webContents.mainFrame&&e.senderFrame.url.split('#')[0]===allowed);}
function guard(fn){return (e,...args)=>{if(!trusted(e))throw Error('Untrusted sender');return fn(...args);};}
function showMain(){main.show();main.focus();}
function savePosition(){try{if(overlay&&!overlay.isDestroyed())fs.writeFileSync(path.join(folder,'overlay.json'),JSON.stringify(overlay.getBounds()));}catch(e){console.error(e);}}
function position(){
 let p;try{p=JSON.parse(fs.readFileSync(path.join(folder,'overlay.json'),'utf8'));}catch{}
 const display=p&&Number.isFinite(p.x)&&Number.isFinite(p.y)?screen.getDisplayMatching({x:p.x,y:p.y,width:350,height:76}):screen.getPrimaryDisplay();
 const a=display.workArea;
 return {x:Math.round(Math.max(a.x,Math.min(a.x+a.width-350,p?.x??a.x+a.width-370))),y:Math.round(Math.max(a.y,Math.min(a.y+a.height-76,p?.y??a.y+20)))};
}
function toggleOverlay(){if(overlay.isVisible())overlay.hide();else {overlay.setPosition(position().x,position().y);overlay.showInactive();}}
function setGhost(value){ghost=value;overlay.setIgnoreMouseEvents(ghost,{forward:true});overlay.webContents.send('library:ghost',ghost);updateTray();}
function act(command){request(command).catch(e=>dialog.showErrorBox('Library',e.message));}
function updateTray(){if(!tray)return;tray.setContextMenu(Menu.buildFromTemplate([{label:'Open library',click:showMain},{label:'Toggle Desk Strip',click:toggleOverlay},{label:'Click-through mode',type:'checkbox',checked:ghost,click:i=>setGhost(i.checked)},{label:'Start / pause focus',click:()=>act({type:'toggle'})},{label:'Mute audio',click:()=>act({type:'volume',volume:0})},{type:'separator'},{label:'Quit',click:()=>app.quit()}]));}
const preferences={preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true};
function windows(){
 main=new BrowserWindow({width:1200,height:820,minWidth:760,minHeight:600,show:false,backgroundColor:'#211b16',icon,webPreferences:{...preferences,backgroundThrottling:false}});
 overlay=new BrowserWindow({width:350,height:76,...position(),show:false,frame:false,transparent:true,alwaysOnTop:true,skipTaskbar:true,resizable:false,hasShadow:false,webPreferences:preferences});
 secure(main);secure(overlay);
 hosting=require('./hosting.cjs').registerHosting({ipcMain,guard,utilityProcess,shell:require('electron').shell,folder});
 main.on('close',e=>{if(!quitting){e.preventDefault();main.hide();}});
 main.once('ready-to-show',()=>main.show());
 overlay.on('moved',savePosition);
 screen.on('display-removed',()=>{const p=position();overlay.setPosition(p.x,p.y);});
 ipcMain.handle('library:get',guard(()=>request({type:'get'})));
 ipcMain.handle('library:command',guard(command=>{if(!command||['get','shutdown'].includes(command.type))throw Error('Invalid command');return request(command);}));
 ipcMain.handle('library:overlay',guard(toggleOverlay));
 ipcMain.handle('library:open',guard(showMain));
 ipcMain.handle('library:ghost',guard(()=>{setGhost(!ghost);return ghost;}));
 ipcMain.handle('library:quit',guard(()=>app.quit()));
 ipcMain.handle('library:export',guard(async()=>{
  const state=await request({type:'get'});
  const result=await dialog.showSaveDialog(main,{title:'Export private library data',defaultPath:'larp-library-export.json',filters:[{name:'JSON',extensions:['json']}]});
  if(result.canceled||!result.filePath)return false;
  await fs.promises.writeFile(result.filePath,JSON.stringify({exportedAt:new Date().toISOString(),state},null,2),'utf8');
  return true;
 }));
 const loaded=Promise.all([main.loadFile(page),overlay.loadFile(page,{hash:'overlay'})]);
 tray=new Tray(icon);tray.setToolTip('LARP the library');tray.on('double-click',showMain);updateTray();
 const shortcuts={'CommandOrControl+Shift+O':toggleOverlay,'CommandOrControl+Shift+Space':()=>act({type:'toggle'}),'CommandOrControl+Shift+M':()=>act({type:'volume',volume:latest?.volume?0:.2}),'CommandOrControl+Shift+G':()=>setGhost(!ghost)};
 const unavailable=Object.entries(shortcuts).filter(([key,fn])=>!globalShortcut.register(key,fn)).map(([key])=>key);
 if(unavailable.length)main.once('show',()=>dialog.showMessageBox(main,{type:'info',message:'Some shortcuts are unavailable. Tray controls still work.',detail:unavailable.join(', ')}));
 powerMonitor.on('suspend',()=>{request({type:'pause'}).catch(console.error);});
 if(smokeMode) loaded.then(runSmoke).catch(e=>{console.error(e);app.exit(1);});
}
async function runSmoke(){
 const assert=require('node:assert/strict');
 const script=async(w,code)=>w.webContents.executeJavaScript(code);
 const timeout=setTimeout(()=>{console.error('Smoke test timed out');app.exit(1);},20000);
 try{
  const state=await script(main,'window.library.get()');
  assert.equal(state.version,1);
  if(smokeRestore){assert.ok(state.tasks.some(t=>t.text==='Smoke test task'));assert.equal(state.timer.status,'paused');assert.equal(state.notebook,'Restored from backup');}
  else{
   await script(main,"window.library.command({type:'addTask',text:'Smoke test task'})");
   const fromOverlay=await script(overlay,'window.library.get()');
   assert.ok(fromOverlay.tasks.some(t=>t.text==='Smoke test task'));
   await script(overlay,"window.library.command({type:'toggle'})");
   assert.equal((await script(main,'window.library.get()')).timer.status,'running');
   await script(main,'window.library.overlay()');
   assert.equal(overlay.isVisible(),true);
   await script(overlay,'window.library.ghost()');
   assert.equal(ghost,true);
   setGhost(false);
   await script(main,'window.library.overlay()');
   assert.equal(overlay.isVisible(),false);
   const paused=await script(main,"window.library.command({type:'pause'})");
   await require('./room-smoke.cjs').smokeRoom({main,BrowserWindow,script,hosting});
   const backup={state:{...paused,notebook:'Restored from backup'}};
   await script(main,'window.library.command('+JSON.stringify({type:'restore',backup})+')');
   assert.equal((await script(overlay,'window.library.get()')).notebook,backup.state.notebook);
   assert.ok(await script(main,"document.body.innerText.includes('Recent focus sessions')"));
  }
  console.log('Desktop IPC, SQLite '+(smokeRestore?'restart recovery':'shared state and overlay API')+' smoke passed');
  clearTimeout(timeout);app.quit();
 }catch(e){clearTimeout(timeout);console.error(e);app.exit(1);}
}
if(!app.requestSingleInstanceLock()){app.quit();}else{
 app.on('second-instance',()=>{if(main)showMain();});
 app.whenReady().then(async()=>{
  folder=!smokeMode&&process.env.PORTABLE_EXECUTABLE_DIR?path.join(process.env.PORTABLE_EXECUTABLE_DIR,'larp-library-data'):app.getPath('userData');
  fs.mkdirSync(folder,{recursive:true});
  await startStorage();windows();
 }).catch(e=>{dialog.showErrorBox('Could not open your library',e.message+'\nCheck the data directory permissions. Existing data has not been reset.');quitting=true;app.quit();});
 app.on('before-quit',e=>{if(quitting)return;e.preventDefault();if(hosting?.active() && dialog.showMessageBoxSync(main,{type:'question',message:'Close the shared library and disconnect its guests?',buttons:['Keep hosting','Quit'],defaultId:0,cancelId:0})!==1)return;hosting?.stop();quitting=true;savePosition();globalShortcut.unregisterAll();request({type:'shutdown'}).catch(console.error).finally(()=>{worker?.kill();app.quit();});});
}
