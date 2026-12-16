// MONSTRY X — aplicativo instalável (PC e celular). É o próprio site, instalado com ícone e tela cheia.
(() => {
  const el = (tag, text, className) => { const n = document.createElement(tag); if (text) n.textContent = text; if (className) n.className = className; return n; };
  const instalado = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  let pedido = null; // o navegador entrega este "pedido de instalação" quando o site pode ser instalado

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { /* sem motor: o site segue normal */ }));
  }

  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const textoAjuda = () => ios
    ? 'No iPhone ou iPad: toque em Compartilhar e depois em Adicionar à Tela de Início.'
    : 'Se o botão não abrir a instalação: abra o menu do navegador e escolha Instalar aplicativo (ou Adicionar à tela inicial).';

  const botoes = new Set();
  const pinta = () => botoes.forEach(b => { b.hidden = instalado(); });
  function criaBotao(classe, topo) {
    const b = el('button', 'Instalar aplicativo', classe); b.type = 'button'; b.hidden = topo ? true : instalado(); if (!topo) botoes.add(b);
    b.addEventListener('click', async () => {
      if (pedido) { pedido.prompt(); try { await pedido.userChoice; } catch { /* tudo bem */ } pedido = null; return; }
      const aviso = b.parentElement?.querySelector('.mxapp-ajuda'); if (aviso) aviso.hidden = !aviso.hidden;
    });
    return b;
  }

  // Cartão na seção de mods e botão pequeno no topo.
  function monta() {
    const aviso = document.querySelector('#mods-site .mxmod') || document.querySelector('#mods-site .download-notice');
    if (aviso && !document.getElementById('mxApp')) {
      const cartao = el('div', '', 'download-notice mxapp'); cartao.id = 'mxApp';
      cartao.append(el('strong', 'Aplicativo MONSTRY X'), el('span', 'Instale o MONSTRY X no seu computador ou celular. Abre em tela cheia, com ícone próprio, e usa os mods direto.'));
      const linha = el('div', '', 'mxapp-linha'); linha.append(criaBotao('button button-primary'));
      const ok = el('span', 'O aplicativo já está instalado neste aparelho.', 'mxapp-ok'); ok.hidden = !instalado(); linha.append(ok);
      const ajuda = el('span', textoAjuda(), 'mxapp-ajuda'); ajuda.hidden = true; linha.append(ajuda);
      cartao.append(linha); aviso.classList.contains('mxmod') ? aviso.prepend(cartao) : aviso.after(cartao);
    }
    const nav = document.querySelector('.topbar nav, header nav');
    if (nav && !document.getElementById('mxAppTopo')) { const b = criaBotao('mxapp-topo', true); b.id = 'mxAppTopo'; nav.after(b); }
  }
  monta(); pinta();

  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedido = e; const t = document.getElementById('mxAppTopo'); if (t && !instalado()) t.hidden = false; });
  window.addEventListener('appinstalled', () => { pedido = null; document.querySelectorAll('.mxapp-ok').forEach(x => { x.hidden = false; }); pinta(); document.getElementById('mxAppTopo')?.setAttribute('hidden', ''); });
  if (instalado()) document.documentElement.classList.add('mx-app');
  window.mxInstalarApp = () => { const b = document.querySelector('#mxApp button'); b?.click(); };
})();
