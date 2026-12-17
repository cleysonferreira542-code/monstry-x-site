// MONSTRY X — ligação com o aplicativo: entrar já conectado, voltar do e-mail para o app e "Abrir no aplicativo".
// Tudo aqui só usa o login que o próprio Supabase já entrega; nenhuma chave secreta fica no site.
(() => {
  'use strict';
  const dentro = () => !!(typeof window.mxApp?.atualizar === 'function' || window.Capacitor?.isNativePlatform?.() || /MONSTRYXApp/i.test(navigator.userAgent));
  const FUNCAO = (window.MONSTRY_SUPABASE_URL || 'https://salyjlyedcfqxxcvpjxn.supabase.co').replace(/\/$/, '') + '/functions/v1/hyper-handler';
  let client = null, session = null;
  const el = (t, txt, cls) => { const e = document.createElement(t); if (txt) e.textContent = txt; if (cls) e.className = cls; return e; };
  const TOKEN = /^[A-Za-z0-9_-]{10,200}$/;

  async function entra(t) {
    if (!TOKEN.test(t || '') || !client) return false;
    try { const {error} = await client.auth.verifyOtp({token_hash: t, type: 'magiclink'}); return !error; } catch { return false; }
  }
  function limpaUrl() { try { const u = new URL(location.href); u.searchParams.delete('entrar'); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch { /* ignora */ } }

  // Aplicativo aberto por monstryx://entrar?t=... (Windows manda ?entrar=...; Android manda pelo plugin App)
  let pendente = new URLSearchParams(location.search).get('entrar');
  async function tentaPendente() { if (!pendente || !client) return; const t = pendente; pendente = null; limpaUrl(); const ok = await entra(t); if (ok) setTimeout(() => location.reload(), 300); }
  const App = window.Capacitor?.Plugins?.App;
  if (App?.addListener) App.addListener('appUrlOpen', ev => {
    try {
      const u = new URL(ev.url); if (u.protocol !== 'monstryx:') return;
      if (u.hostname === 'entrar') { pendente = u.searchParams.get('t'); tentaPendente(); }
      else if (u.hostname === 'abrir') { const x = u.searchParams.get('x') || ''; if (/^[A-Za-z0-9._~\-=&%:+\/?]{0,2000}$/.test(x)) { const [qs, ...r] = x.split('#'); location.href = location.pathname + (qs.startsWith('?') ? qs + '&app=1' : '?app=1') + (r.length ? '#' + r.join('#') : ''); } }
    } catch { /* link inválido */ }
  });

  // Site no navegador, conta conectada: botão que abre o aplicativo já entrando na mesma conta
  async function abrirConectado(msg, botao) {
    botao.disabled = true; msg.textContent = 'Preparando…';
    try {
      const token = session?.access_token || (await client.auth.getSession())?.data?.session?.access_token;
      if (!token) throw new Error('sem login');
      const r = await fetch(FUNCAO, {method: 'POST', headers: {Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', apikey: window.MONSTRY_SUPABASE_ANON_KEY || ''}, body: '{}'});
      const d = await r.json().catch(() => ({})); if (!r.ok || !TOKEN.test(d.t || '')) throw new Error(d.erro || 'falhou');
      msg.textContent = 'Abrindo o aplicativo… Se nada acontecer, ele ainda não está instalado neste aparelho.';
      location.href = `monstryx://entrar?t=${encodeURIComponent(d.t)}`;
    } catch { msg.textContent = 'Não foi possível agora. Confira se você está conectado e tente de novo.'; }
    setTimeout(() => { botao.disabled = false; }, 4000);
  }
  function botaoNoSite() {
    if (dentro()) return;
    const grade = document.querySelector('#aplicativos .download-grid'); if (!grade) return;
    let caixa = document.getElementById('mxAppConectado');
    if (!caixa) { caixa = el('article', '', 'download-card'); caixa.id = 'mxAppConectado'; grade.append(caixa); }
    caixa.textContent = '';
    caixa.append(el('div', '🔗', 'platform-icon'), el('h3', 'Já tem o aplicativo?'));
    if (!session) { caixa.append(el('p', 'Entre na sua conta aqui no site e depois use este botão para abrir o aplicativo já conectado.')); return; }
    caixa.append(el('p', 'Abre o aplicativo já entrando na sua conta, sem digitar senha de novo.'));
    const b = el('button', 'Abrir no aplicativo conectado', 'button button-primary'); b.type = 'button'; const m = el('p', '', 'mxapp-dica'); m.setAttribute('role', 'status');
    b.addEventListener('click', () => abrirConectado(m, b)); caixa.append(b, m);
  }
  // Links do e-mail (esqueci a senha / confirmar conta) abertos no navegador: oferece continuar no aplicativo
  const hashInicial = location.hash || '', buscaInicial = location.search || '';
  function ofertaEmail() {
    if (dentro() || document.getElementById('mxAbrirApp')) return;
    const h = hashInicial;
    if (!/(type=(recovery|signup|magiclink|invite)|access_token=)/.test(h)) return;
    const barra = el('div', '', 'mx-abrir-app'); barra.id = 'mxAbrirApp'; barra.setAttribute('role', 'status');
    const a = el('a', 'Abrir no aplicativo', 'button button-ghost'); a.href = `monstryx://abrir?x=${encodeURIComponent(buscaInicial.replace(/([?&])entrar=[^&]*&?/,'$1').replace(/[?&]$/,'') + h)}`;
    const f = el('button', '×', 'mx-abrir-fecha'); f.type = 'button'; f.setAttribute('aria-label', 'Fechar'); f.addEventListener('click', () => barra.remove());
    barra.append(el('span', 'Tem o aplicativo instalado?'), a, f); document.body.append(barra);
  }
  document.addEventListener('mx:profile', e => { client = e.detail.client; session = e.detail.user ? {} : null; botaoNoSite(); tentaPendente(); });
  document.addEventListener('mx:pagina', botaoNoSite);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ofertaEmail); else ofertaEmail();
})();
