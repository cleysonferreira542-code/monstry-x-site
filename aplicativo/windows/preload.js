// MONSTRY X — ponte mínima entre o site e o aplicativo: o site pode pedir para a janela aparecer (ao clicar num aviso)
// e pedir para instalar a atualização nova (o aplicativo baixa, instala e reabre sozinho).
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('mxApp', {
  mostrar: () => ipcRenderer.send('mx:mostrar'),
  atualizar: () => ipcRenderer.invoke('mx:atualizar'),
  aoProgresso: (cb) => { ipcRenderer.on('mx:progresso', (_e, n) => { if (typeof cb === 'function') cb(Number(n) || 0); }); }
});
