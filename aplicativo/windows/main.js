// MONSTRY X — aplicativo para Windows. É uma janela própria que abre o site oficial direto da internet,
// então fichas, mods e correções aparecem sozinhos. Se estiver sem internet, mostra uma tela de aviso.
const { app, BrowserWindow, shell, Menu, session, Tray, nativeImage, ipcMain } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');

const SITE = 'https://cleysonferreira542-code.github.io/monstry-x-site/?app=1';
const SITE_ORIGEM = new URL(SITE).origin;
// Endereços que podem abrir DENTRO do aplicativo (o site e o login/banco de dados). O resto abre no navegador.
const PERMITIDOS = [SITE_ORIGEM, 'https://salyjlyedcfqxxcvpjxn.supabase.co'];

if (!app.requestSingleInstanceLock()) { app.quit(); }
app.setAppUserModelId('com.monstryx.app'); // o Windows precisa disso para mostrar os avisos
let janela = null, bandeja = null, saindo = false, avisouBandeja = false;
const iniciouOculto = process.argv.includes('--oculto'); // aberto junto com o Windows: começa escondido perto do relógio

function mostra() { if (!janela) { criaJanela(); return; } if (janela.isMinimized()) janela.restore(); janela.show(); janela.focus(); }
app.on('second-instance', mostra);
ipcMain.on('mx:mostrar', (evento) => { if (janela && evento.sender === janela.webContents) mostra(); });

// Atualização por dentro: o site pede, o aplicativo baixa a versão nova da página Releases, instala sozinho e reabre.
autoUpdater.autoDownload = false;
autoUpdater.autoInstallOnAppQuit = false;
let atualizando = false;
autoUpdater.on('download-progress', (p) => { if (janela && !janela.isDestroyed()) janela.webContents.send('mx:progresso', Math.round(p.percent || 0)); });
ipcMain.handle('mx:atualizar', async (evento) => {
  // só a página do próprio MONSTRY X, dentro da janela principal, pode mandar instalar
  let origem = ''; try { origem = new URL(evento.senderFrame?.url || '').origin; } catch { /* ignora */ }
  if (!janela || evento.sender !== janela.webContents || origem !== SITE_ORIGEM) return { ok: false, motivo: 'não permitido' };
  if (!app.isPackaged) return { ok: false, motivo: 'modo de desenvolvimento' };
  if (atualizando) return { ok: true };
  atualizando = true;
  try {
    const achou = await autoUpdater.checkForUpdates();
    if (!achou || !achou.isUpdateAvailable) { atualizando = false; return { ok: false, motivo: 'sem versão nova' }; }
    await autoUpdater.downloadUpdate();
    setTimeout(() => { saindo = true; autoUpdater.quitAndInstall(true, true); }, 1500); // instala em silêncio e abre de novo
    return { ok: true };
  } catch (erro) { atualizando = false; return { ok: false, motivo: String((erro && erro.message) || erro).slice(0, 120) }; }
});

function criaBandeja() {
  const imagem = nativeImage.createFromPath(path.join(__dirname, 'build', 'icon.png')).resize({ width: 16, height: 16 });
  bandeja = new Tray(imagem);
  bandeja.setToolTip('MONSTRY X');
  const monta = () => Menu.buildFromTemplate([
    { label: 'Abrir MONSTRY X', click: mostra },
    { label: 'Abrir quando ligar o computador', type: 'checkbox', checked: app.getLoginItemSettings().openAtLogin,
      click: (item) => { app.setLoginItemSettings({ openAtLogin: item.checked, args: ['--oculto'] }); } },
    { type: 'separator' },
    { label: 'Sair de vez', click: () => { saindo = true; app.quit(); } }
  ]);
  bandeja.setContextMenu(monta());
  bandeja.on('click', mostra);
}

function abreOffline() { janela.loadFile(path.join(__dirname, 'offline.html'), { query: { site: SITE } }); }

function criaJanela() {
  janela = new BrowserWindow({
    width: 1280, height: 820, minWidth: 380, minHeight: 560, backgroundColor: '#090b0f', title: 'MONSTRY X', show: false,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, preload: path.join(__dirname, 'preload.js'), autoplayPolicy: 'no-user-gesture-required', spellcheck: false, backgroundThrottling: false }
  });
  Menu.setApplicationMenu(null);
  janela.setMenuBarVisibility(false);
  janela.once('ready-to-show', () => { if (!iniciouOculto) janela.show(); });
  // O número depois de MONSTRYXApp/ é a versão deste aplicativo; o site compara com a mais nova para avisar de atualização.
  janela.webContents.setUserAgent(`${janela.webContents.getUserAgent()} MONSTRYXApp/${app.getVersion()}`);

  // Links de fora do MONSTRY X abrem no navegador do computador (só http e https).
  const fora = url => { try { const u = new URL(url); if (u.protocol === 'https:' || u.protocol === 'http:') shell.openExternal(url); } catch { /* ignora */ } };
  janela.webContents.setWindowOpenHandler(({ url }) => { if (PERMITIDOS.some(o => url.startsWith(o))) return { action: 'allow' }; fora(url); return { action: 'deny' }; });
  janela.webContents.on('will-navigate', (evento, url) => { if (url.startsWith('file:')) return; if (!PERMITIDOS.some(o => url.startsWith(o))) { evento.preventDefault(); fora(url); } });
  janela.webContents.on('did-fail-load', (_e, codigo, _d, url, principal) => { if (principal && codigo !== -3 && url.startsWith('http')) abreOffline(); });

  // F11 liga e desliga a tela cheia (preenche a tela toda). Esc também sai da tela cheia.
  janela.webContents.on('before-input-event', (evento, tecla) => {
    if (tecla.type !== 'keyDown') return;
    if (tecla.key === 'F11') { evento.preventDefault(); janela.setFullScreen(!janela.isFullScreen()); }
    else if (tecla.key === 'Escape' && janela.isFullScreen()) { evento.preventDefault(); janela.setFullScreen(false); }
  });

  janela.loadURL(SITE);
  // Fechar a janela não encerra o aplicativo: ele fica perto do relógio para continuar avisando das mensagens.
  janela.on('close', (evento) => {
    if (saindo) return;
    evento.preventDefault(); janela.hide();
    if (!avisouBandeja && bandeja) { avisouBandeja = true; try { bandeja.displayBalloon({ title: 'MONSTRY X continua aberto', content: 'Ele fica perto do relógio para te avisar das mensagens. Para fechar de vez, clique com o botão direito no ícone e escolha Sair de vez.' }); } catch { /* ignora */ } }
  });
  janela.on('closed', () => { janela = null; });
}

app.whenReady().then(() => {
  // O aplicativo só precisa de som, tela cheia e avisos. Câmera, microfone, localização e o resto ficam bloqueados.
  session.defaultSession.setPermissionRequestHandler((_wc, permissao, ok) => ok(permissao === 'fullscreen' || permissao === 'notifications'));
  criaBandeja();
  criaJanela();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) criaJanela(); });
});
app.on('before-quit', () => { saindo = true; });
app.on('window-all-closed', () => { /* continua na bandeja */ });
