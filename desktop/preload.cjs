const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('library',{
 hosting:{summary:()=>ipcRenderer.invoke('room:summary'),copy:()=>ipcRenderer.invoke('room:copy'),status:()=>ipcRenderer.invoke('room:status'),start:options=>ipcRenderer.invoke('room:start',options),open:()=>ipcRenderer.invoke('room:open'),stop:()=>ipcRenderer.invoke('room:stop')},
 get:()=>ipcRenderer.invoke('library:get'),
 command:command=>ipcRenderer.invoke('library:command',command),
 overlay:()=>ipcRenderer.invoke('library:overlay'),
 open:()=>ipcRenderer.invoke('library:open'),
 ghost:()=>ipcRenderer.invoke('library:ghost'),
 quit:()=>ipcRenderer.invoke('library:quit'),
 exportData:()=>ipcRenderer.invoke('library:export'),
 subscribe:callback=>{const listener=(_event,state)=>callback(state);ipcRenderer.on('library:state',listener);return()=>ipcRenderer.removeListener('library:state',listener);}
});
