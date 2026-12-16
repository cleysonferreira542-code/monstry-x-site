// MONSTRY X — aplicativo para Windows. É uma janela própria que abre o site oficial direto da internet,
// então fichas, mods e correções aparecem sozinhos. Se estiver sem internet, mostra uma tela de aviso.
const { app, BrowserWindow, shell, Menu, session } = require('electron');
const path = require('path');

const SITE = 'https://cleysonferreira542-code.github.io/monstry-x-site/?app=1';
const SITE_ORIGEM = new URL(SITE).origin;
// Endereços que podem abrir DENTRO do aplicativo (o site e o login/banco de dados). O resto abre no navegador.
const PERMITIDOS = [SITE_ORIGEM, 'https://salyjlyedcfqxxcvpjxn.supabase.co'];

if (!app.requestSingleInstanceLock()) { app.quit(); }
let janela = null;
app.on('second-instance', () => { if (janela) { if (janela.isMinimized()) janela.restore(); janela.focus(); } });

function abreOffline() { janela.loadFile(path.join(__dirname, 'offline.html'), { query: { site: SITE } }); }

function criaJanela() {
  janela = new BrowserWindow({
    width: 1280, height: 820, minWidth: 380, minHeight: 560, backgroundColor: '#090b0f', title: 'MONSTRY X', show: false,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, autoplayPolicy: 'no-user-gesture-required', spellcheck: false }
  });
  Menu.setApplicationMenu(null);
  janela.setMenuBarVisibility(false);
  janela.once('ready-to-show', () => janela.show());
  janela.webContents.setUserAgent(`${janela.webContents.getUserAgent()} MONSTRYXApp/1.0`);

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
  janela.on('closed', () => { janela = null; });
}

app.whenReady().then(() => {
  // O aplicativo só precisa de som e tela cheia. Câmera, microfone, localização e o resto ficam bloqueados.
  session.defaultSession.setPermissionRequestHandler((_wc, permissao, ok) => ok(permissao === 'fullscreen'));
  criaJanela();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) criaJanela(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
