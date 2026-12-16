// MONSTRY X — aba Aplicativos: botões de download (Windows e Android) e instalação como janela (PC e celular).
(() => {
  const el = (tag, text, className) => { const n = document.createElement(tag); if (text) n.textContent = text; if (className) n.className = className; return n; };
  const instalado = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  let pedido = null; // o navegador entrega este "pedido de instalação" quando o site pode ser instalado

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { /* sem motor: o site segue normal */ }));
  }
  // Dentro do aplicativo (janela do Windows, app do Android ou site instalado) a aba Aplicativos não faz sentido: ela some.
  let dentroDoApp = instalado() || /MONSTRYXApp/.test(navigator.userAgent);
  try {
    if (/[?&]app=1(&|$)/.test(location.search)) localStorage.setItem('mx-dentro-app', '1');
    if (localStorage.getItem('mx-dentro-app') === '1') dentroDoApp = true;
  } catch (e) { /* sem armazenamento: vale só a detecção direta */ }
  if (dentroDoApp) document.documentElement.classList.add('mx-app');

  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const textoAjuda = () => ios
    ? 'No iPhone ou iPad: toque em Compartilhar e depois em Adicionar à Tela de Início.'
    : 'Se o botão não abrir a instalação: abra o menu do navegador e escolha Instalar aplicativo (ou Adicionar à tela inicial).';

  // ---------- cartão "Instalar como janela" ----------
  const linha = document.getElementById('mxAppLinha');
  let botaoJanela = null, okJanela = null;
  if (linha) {
    botaoJanela = el('button', 'Instalar aplicativo', 'button button-primary'); botaoJanela.type = 'button';
    okJanela = el('span', 'O aplicativo já está instalado neste aparelho.', 'mxapp-ok');
    const ajuda = el('span', textoAjuda(), 'mxapp-ajuda'); ajuda.hidden = true;
    const pinta = () => { botaoJanela.hidden = instalado(); okJanela.hidden = !instalado(); };
    botaoJanela.addEventListener('click', async () => {
      if (pedido) { pedido.prompt(); try { await pedido.userChoice; } catch { /* tudo bem */ } pedido = null; return; }
      ajuda.hidden = !ajuda.hidden;
    });
    linha.append(botaoJanela, okJanela, ajuda); pinta();
    window.addEventListener('appinstalled', () => { pedido = null; pinta(); });
  }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedido = e; });
  window.mxInstalarApp = () => { location.hash = '#aplicativos'; };

  // ---------- botões de download: só ficam ativos quando o arquivo existe na página Releases ----------
  const REPO = 'cleysonferreira542-code/monstry-x-site';
  const mb = bytes => `${(bytes / 1048576).toFixed(0)} MB`;
  const dia = iso => { try { return new Date(iso).toLocaleDateString(); } catch { return ''; } };
  const marca = (cartao, achado) => {
    const botao = cartao?.querySelector('.mxapp-baixar'), info = cartao?.querySelector('[data-info]'); if (!botao) return;
    if (!achado) { botao.classList.add('mxapp-breve'); botao.removeAttribute('href'); botao.setAttribute('aria-disabled', 'true'); botao.textContent = 'EM BREVE'; return; }
    if (info) info.textContent = `${mb(achado.size)} · ${dia(achado.updated_at)}`;
  };
  fetch(`https://api.github.com/repos/${REPO}/releases/tags/aplicativos`, {headers: {Accept: 'application/vnd.github+json'}})
    .then(r => r.status === 404 ? {assets: []} : r.ok ? r.json() : null)
    .then(rel => {
      if (!rel) return; // sem resposta do GitHub: deixa os links como estão
      const acha = nome => (rel.assets || []).find(a => a.name === nome);
      marca(document.getElementById('appWindows'), acha('MONSTRY-X-Setup.exe'));
      marca(document.getElementById('appAndroid'), acha('MONSTRY-X.apk'));
    }).catch(() => { /* deixa os links como estão */ });
})();
