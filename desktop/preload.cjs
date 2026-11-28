const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('library',{
 get:()=>ipcRenderer.invoke('library:get'),
 command:command=>ipcRenderer.invoke('library:command',command),
 overlay:()=>ipcRenderer.invoke('library:overlay'),
 open:()=>ipcRenderer.invoke('library:open'),
 ghost:()=>ipcRenderer.invoke('library:ghost'),
 quit:()=>ipcRenderer.invoke('library:quit'),
 exportData:()=>ipcRenderer.invoke('library:export'),
 subscribe:callback=>{const listener=(_event,state)=>callback(state);ipcRenderer.on('library:state',listener);return()=>ipcRenderer.removeListener('library:state',listener);}
});
