// MONSTRY X — botão "Visitas" (contador) e online/offline nos perfis.
(() => {
  const LANG = () => (window.MX_LANG || document.documentElement.lang || 'pt').slice(0, 2).toLowerCase();
  const TXT = {
    pt: ['Visitas', 'PRESENÇA', 'Online', 'Offline', 'visto por último às {t}', 'visto por último ontem às {t}', 'visto por último em {d}'],
    en: ['Visits', 'PRESENCE', 'Online', 'Offline', 'last seen at {t}', 'last seen yesterday at {t}', 'last seen on {d}'],
    es: ['Visitas', 'PRESENCIA', 'En línea', 'Desconectado', 'visto por última vez a las {t}', 'visto por última vez ayer a las {t}', 'visto por última vez el {d}'],
    ja: ['訪問数', 'オンライン状況', 'オンライン', 'オフライン', '最終ログイン {t}', '最終ログイン 昨日 {t}', '最終ログイン {d}'],
    fr: ['Visites', 'PRÉSENCE', 'En ligne', 'Hors ligne', 'vu pour la dernière fois à {t}', 'vu pour la dernière fois hier à {t}', 'vu pour la dernière fois le {d}'],
    de: ['Besuche', 'ANWESENHEIT', 'Online', 'Offline', 'zuletzt gesehen um {t} Uhr', 'zuletzt gesehen gestern um {t} Uhr', 'zuletzt gesehen am {d}'],
    it: ['Visite', 'PRESENZA', 'Online', 'Offline', 'ultimo accesso alle {t}', 'ultimo accesso ieri alle {t}', 'ultimo accesso il {d}'],
    ko: ['방문', '접속 상태', '온라인', '오프라인', '마지막 접속 {t}', '마지막 접속 어제 {t}', '마지막 접속 {d}'],
    zh: ['访问', '在线状态', '在线', '离线', '最后在线 {t}', '最后在线 昨天 {t}', '最后在线 {d}'],
  };
  const tx = i => (TXT[LANG()] || TXT.pt)[i];
  const LOCALE = {pt: 'pt-BR', en: 'en', es: 'es', ja: 'ja', fr: 'fr', de: 'de', it: 'it', ko: 'ko', zh: 'zh-CN'};
  const loc = () => LOCALE[LANG()] || 'pt-BR';
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } };
  const url = window.MONSTRY_SUPABASE_URL, key = window.MONSTRY_SUPABASE_ANON_KEY;
  let client = null, user = null, timer = null;

  // ---------- Visitas ----------
  const botao = document.createElement('button');
  botao.type = 'button'; botao.id = 'visitsButton'; botao.className = 'chip visits-float no-i18n'; botao.hidden = true;
  const rotulo = document.createElement('span'), numero = document.createElement('b');
  botao.append(rotulo, document.createTextNode(' '), numero); document.body.append(botao);
  const mostra = n => { rotulo.textContent = tx(0); numero.textContent = Number(n).toLocaleString(loc()); botao.hidden = false; };
  let total = null;
  // Cada acesso novo ao site conta (aba nova ou voltar depois). Recarregar a página na mesma visita não soma de novo.
  async function visita(conta) {
    if (!url || !key) return;
    try {
      const r = await fetch(`${url}/rest/v1/rpc/mx_visit`, {method: 'POST', headers: {apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json'}, body: JSON.stringify({p_visitor: conta ? 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12) : null})});
      if (!r.ok) return; // banco ainda sem o contador: o botão fica escondido
      total = await r.json(); if (typeof total === 'number') mostra(total);
    } catch { /* sem internet: sem botão */ }
  }
  let nova = true;
  try { nova = sessionStorage.getItem('mx-visita') !== '1'; sessionStorage.setItem('mx-visita', '1'); } catch { /* conta */ }
  botao.addEventListener('click', () => visita(false));
  visita(nova);

  // ---------- Online / offline ----------
  const bate = () => { if (client && user && !document.hidden) client.rpc('mx_heartbeat').then(() => {}, () => {}); };
  document.addEventListener('mx:profile', event => {
    client = event.detail?.client || null; user = event.detail?.user || null;
    clearInterval(timer); timer = null;
    if (client && user) { bate(); timer = setInterval(bate, 60000); }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) bate(); });

  const hora = d => d.toLocaleTimeString(loc(), {hour: '2-digit', minute: '2-digit'});
  const dia0 = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  function frase(info) {
    if (info?.online) return tx(2);
    const quando = info?.last_seen ? new Date(info.last_seen) : null;
    if (!quando || Number.isNaN(quando.getTime())) return tx(3);
    const agora = new Date(), ms = agora - quando;
    if (ms < 24 * 3600 * 1000) {
      const ontem = dia0(agora) !== dia0(quando);
      return `${tx(3)} · ${tx(ontem ? 5 : 4).replace('{t}', hora(quando))}`;
    }
    return `${tx(3)} · ${tx(6).replace('{d}', quando.toLocaleDateString(loc(), {day: 'numeric', month: 'long', year: 'numeric'}))}`;
  }
  // Chamada pelo cartão de perfil: preenche a linha de presença.
  window.mxPresenca = async (id, dd, souEu) => {
    if (souEu) { dd.textContent = tx(2); dd.classList.add('mx-online'); return; }
    if (!client) return;
    try {
      const r = await client.rpc('mx_presence_of', {p_user: id});
      if (r.error || r.data === null) { dd.closest('div')?.remove(); return; }
      dd.textContent = frase(r.data); dd.classList.toggle('mx-online', Boolean(r.data.online));
    } catch { dd.closest('div')?.remove(); }
  };
  window.mxPresencaRotulo = () => tx(1);
})();
