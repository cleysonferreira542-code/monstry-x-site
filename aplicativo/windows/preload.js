// MONSTRY X — ponte mínima entre o site e o aplicativo: só deixa o site pedir para a janela aparecer (ao clicar num aviso).
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('mxApp', { mostrar: () => ipcRenderer.send('mx:mostrar') });
