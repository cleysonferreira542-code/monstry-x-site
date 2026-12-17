// MONSTRY X — aplicativo para Windows. É uma janela própria que abre o site oficial direto da internet,
// então fichas, mods e correções aparecem sozinhos. Se estiver sem internet, mostra uma tela de aviso.
const { app, BrowserWindow, shell, Menu, session, Tray, nativeImage, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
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
// Arquivos de mod (.mxmod) e links monstryx:// (voltar do e-mail e entrar já conectado) chegam por aqui.
const caminhoMods = () => path.join(app.getPath('documents'), 'MONSTRY X', 'Mods');
const BASE_SITE = SITE.split('?')[0];
let modPendente = null;
function mandaMod(texto) {
  if (!janela || janela.isDestroyed()) { modPendente = texto; return; }
  const manda = () => setTimeout(() => { if (janela && !janela.isDestroyed()) janela.webContents.send('mx:mod-arquivo', texto); }, 600);
  if (janela.webContents.isLoading()) janela.webContents.once('did-finish-load', manda); else manda();
}
function abreArquivoMod(caminho) {
  try {
    if (typeof caminho !== 'string' || !/\.mxmod$/i.test(caminho)) return;
    const info = fs.statSync(caminho); if (!info.isFile() || info.size > 20000) return;
    mostra(); mandaMod(fs.readFileSync(caminho, 'utf8'));
  } catch { /* arquivo sumiu ou não abre: ignora */ }
}
const SEGURO = /^[A-Za-z0-9._~\-=&%:+\/]{0,2000}$/;
// Botão "Baixar mod" do site: o site manda o mod por monstryx://mod?d=... e o aplicativo guarda na pasta dos mods.
function guardaModDoSite(d) {
  try {
    if (!/^[A-Za-z0-9_-]{10,25000}$/.test(d)) return;
    const texto = Buffer.from(d.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
    if (texto.length > 20000) return;
    const obj = JSON.parse(texto); if (obj?.mxmod !== 1 || typeof obj.tema !== 'object' || !obj.tema) return;
    const arq = String(obj.nome || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'mod';
    fs.mkdirSync(caminhoMods(), { recursive: true });
    fs.writeFileSync(path.join(caminhoMods(), `${arq}.mxmod`), texto, 'utf8');
    mostra();
    if (janela && !janela.isDestroyed()) janela.webContents.send('mx:mods-mudou');
    dialog.showMessageBox(janela || undefined, { type: 'info', title: 'MONSTRY X', message: 'Pronto, mod baixado!', detail: 'Abra a aba Mods do aplicativo e ative o mod.', buttons: ['Ok'] });
  } catch { /* mod inválido: ignora */ }
}
function abreLink(link) {
  try {
    const u = new URL(link); if (u.protocol !== 'monstryx:') return;
    let destino = null;
    if (u.hostname === 'entrar') { const t = u.searchParams.get('t') || ''; if (/^[A-Za-z0-9_-]{10,200}$/.test(t)) destino = `${SITE}&entrar=${t}`; }
    else if (u.hostname === 'abrir') {
      const x = u.searchParams.get('x') || '';
      if (SEGURO.test(x)) { const [qs, ...resto] = x.split('#'); const h = resto.join('#'); destino = BASE_SITE + (qs.startsWith('?') && qs.length > 1 ? `${qs}&app=1` : '?app=1') + (h ? `#${h}` : ''); }
    }
    if (u.hostname === 'mod') { guardaModDoSite(u.searchParams.get('d') || ''); return; }
    if (!destino) return;
    mostra(); if (janela) janela.loadURL(destino);
  } catch { /* link inválido: ignora */ }
}
const daLinha = (argv) => { for (const a of argv.slice(1)) { if (/^monstryx:/i.test(a)) abreLink(a); else if (/\.mxmod$/i.test(a)) abreArquivoMod(a); } };
app.on('second-instance', (_e, argv) => { mostra(); daLinha(argv); });
if (process.defaultApp) { if (process.argv.length >= 2) app.setAsDefaultProtocolClient('monstryx', process.execPath, [path.resolve(process.argv[1])]); } else app.setAsDefaultProtocolClient('monstryx');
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

// O site (só dentro da janela principal) pede para guardar um mod baixado numa pasta e para listar os que já estão lá.
const donoOk = (evento) => { let origem = ''; try { origem = new URL(evento.senderFrame?.url || '').origin; } catch { /* ignora */ } return !!janela && evento.sender === janela.webContents && origem === SITE_ORIGEM; };
ipcMain.handle('mx:guardar-mod', (evento, nome, texto) => {
  if (!donoOk(evento)) return { ok: false };
  try {
    const arq = String(nome || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'mod';
    if (typeof texto !== 'string' || texto.length > 20000) return { ok: false };
    const d = JSON.parse(texto); if (d?.mxmod !== 1) return { ok: false };
    fs.mkdirSync(caminhoMods(), { recursive: true });
    const destino = path.join(caminhoMods(), `${arq}.mxmod`);
    fs.writeFileSync(destino, texto, 'utf8');
    return { ok: true, caminho: destino };
  } catch { return { ok: false }; }
});
ipcMain.handle('mx:salvar-mod', async (evento, nome, texto) => {
  if (!donoOk(evento)) return { ok: false };
  try {
    if (typeof texto !== 'string' || texto.length > 20000) return { ok: false };
    const d = JSON.parse(texto); if (d?.mxmod !== 1) return { ok: false };
    const arq = String(nome || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'mod';
    fs.mkdirSync(caminhoMods(), { recursive: true });
    const r = await dialog.showSaveDialog(janela, { title: 'Salvar mod do MONSTRY X', defaultPath: path.join(caminhoMods(), `${arq}.mxmod`), filters: [{ name: 'Mod do MONSTRY X', extensions: ['mxmod'] }] });
    if (r.canceled || !r.filePath) return { ok: false, cancelado: true };
    const destino = r.filePath.toLowerCase().endsWith('.mxmod') ? r.filePath : `${r.filePath}.mxmod`;
    fs.writeFileSync(destino, texto, 'utf8');
    return { ok: true };
  } catch { return { ok: false }; }
});
ipcMain.handle('mx:listar-mods', (evento) => {
  if (!donoOk(evento)) return [];
  try {
    return fs.readdirSync(caminhoMods()).filter((f) => /\.mxmod$/i.test(f)).slice(0, 100).map((f) => {
      try { const c = path.join(caminhoMods(), f); if (fs.statSync(c).size > 20000) return null; return { arquivo: f, texto: fs.readFileSync(c, 'utf8') }; } catch { return null; }
    }).filter(Boolean);
  } catch { return []; }
});
ipcMain.handle('mx:abrir-pasta-mods', (evento) => { if (!donoOk(evento)) return false; try { fs.mkdirSync(caminhoMods(), { recursive: true }); shell.openPath(caminhoMods()); return true; } catch { return false; } });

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
  // O aplicativo só precisa de som, tela cheia, avisos e microfone (só áudio, para gravar mensagens de voz no chat). Câmera, localização e o resto ficam bloqueados.
  session.defaultSession.setPermissionRequestHandler((_wc, permissao, ok, detalhes) => ok(permissao === 'fullscreen' || permissao === 'notifications' || (permissao === 'media' && Array.isArray(detalhes?.mediaTypes) && detalhes.mediaTypes.length > 0 && detalhes.mediaTypes.every((t) => t === 'audio'))));
  session.defaultSession.setPermissionCheckHandler((_wc, permissao, origem, detalhes) => origem.startsWith(SITE_ORIGEM) && (permissao === 'media' ? detalhes?.mediaType === 'audio' : (permissao === 'fullscreen' || permissao === 'notifications')));
  criaBandeja();
  criaJanela();
  daLinha(process.argv); // aberto por um arquivo .mxmod ou por um link monstryx://
  if (modPendente) { mandaMod(modPendente); modPendente = null; }
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) criaJanela(); });
});
app.on('before-quit', () => { saindo = true; });
app.on('window-all-closed', () => { /* continua na bandeja */ });
