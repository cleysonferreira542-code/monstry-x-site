// MONSTRY X — ponte mínima entre o site e o aplicativo: o site pode pedir para a janela aparecer (ao clicar num aviso)
// e pedir para instalar a atualização nova (o aplicativo baixa, instala e reabre sozinho).
const { contextBridge, ipcRenderer } = require('electron');
// Mods abertos por arquivo (dois cliques) chegam antes do site carregar: guarda até o site pedir.
const modsPendentes = []; let ouvinteMod = null;
ipcRenderer.on('mx:mod-arquivo', (_e, texto) => { if (typeof texto !== 'string' || texto.length > 20000) return; if (ouvinteMod) ouvinteMod(texto); else modsPendentes.push(texto); });
let ouvinteMods = null; ipcRenderer.on('mx:mods-mudou', () => { if (ouvinteMods) ouvinteMods(); });
contextBridge.exposeInMainWorld('mxApp', {
  aoModsMudou: (cb) => { if (typeof cb === 'function') ouvinteMods = cb; },
  guardarMod: (nome, texto) => ipcRenderer.invoke('mx:guardar-mod', String(nome || ''), String(texto || '')),
  salvarMod: (nome, texto) => ipcRenderer.invoke('mx:salvar-mod', String(nome || ''), String(texto || '')),
  listarMods: () => ipcRenderer.invoke('mx:listar-mods'),
  abrirPastaMods: () => ipcRenderer.invoke('mx:abrir-pasta-mods'),
  aoModArquivo: (cb) => { if (typeof cb !== 'function') return; ouvinteMod = cb; while (modsPendentes.length) cb(modsPendentes.shift()); },
  mostrar: () => ipcRenderer.send('mx:mostrar'),
  atualizar: () => ipcRenderer.invoke('mx:atualizar'),
  aoProgresso: (cb) => { ipcRenderer.on('mx:progresso', (_e, n) => { if (typeof cb === 'function') cb(Number(n) || 0); }); }
});
