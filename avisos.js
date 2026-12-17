// MONSTRY X — avisos: notificações do chat (mensagem direta, @marcação, grupos) e telinha de "atualização nova" nos aplicativos.
// As regras de quem recebe o quê ficam no banco (avisos.sql). Aqui só mostramos o aviso.
(() => {
  const REPO = 'cleysonferreira542-code/monstry-x-site';
  const $ = id => document.getElementById(id);
  const el = (tag, text, className) => { const n = document.createElement(tag); if (text) n.textContent = text; if (className) n.className = className; return n; };
  const guarda = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* sem armazenamento */ } };
  const le = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };

  const nativo = () => Boolean(window.Capacitor?.isNativePlatform?.());
  const androidApp = () => nativo() && /android/i.test(navigator.userAgent);
  const windowsApp = () => /MONSTRYXApp/.test(navigator.userAgent) && !nativo();
  const dentroDoApp = () => androidApp() || windowsApp();
  const minhaVersao = () => { const m = /MONSTRYXApp\/(?:\d+\.)*(\d+)/.exec(navigator.userAgent); return m ? Number(m[1]) : 0; };
  const plataforma = () => androidApp() ? 'android' : 'windows';

  // ---------- caixinha de aviso dentro do site ----------
  let pilha = null;
  // Só usa foto que está na pasta pública de perfis do próprio Supabase.
  const fotoValida = url => typeof url === 'string' && url.startsWith(`${window.MONSTRY_SUPABASE_URL}/storage/v1/object/public/perfis/`) ? url : '';
  function caixa(titulo, texto, onClick, longa, foto) {
    if (!pilha) { pilha = el('div', '', 'mx-aviso-pilha'); pilha.setAttribute('role', 'status'); pilha.setAttribute('aria-live', 'polite'); document.body.append(pilha); }
    const item = el('button', '', 'mx-aviso-card'); item.type = 'button';
    const textos = el('div', '', 'mx-aviso-textos'); textos.append(el('strong', titulo), el('span', texto));
    if (fotoValida(foto)) { const img = el('img', '', 'mx-aviso-foto'); img.src = foto; img.alt = ''; img.addEventListener('error', () => img.remove()); item.append(img); }
    item.append(textos);
    const fecha = () => item.remove();
    item.addEventListener('click', () => { fecha(); if (onClick) onClick(); });
    pilha.append(item);
    while (pilha.children.length > 4) pilha.firstChild.remove();
    setTimeout(fecha, longa ? 12000 : 7000);
  }

  // ---------- telinha: atualização nova do aplicativo ----------
  async function conferirAtualizacao() {
    if (!dentroDoApp() || le('mx-av-att') === '0') return;
    let release;
    try { const r = await fetch(`https://api.github.com/repos/${REPO}/releases/tags/aplicativos`, {headers: {Accept: 'application/vnd.github+json'}}); if (!r.ok) return; release = await r.json(); } catch (e) { return; }
    const m = /build=(\d+)/.exec(release.body || '');
    if (!m) return;
    const nova = Number(m[1]);
    if (nova <= minhaVersao()) return;
    const arquivo = (release.assets || []).find(a => a.name === (plataforma() === 'android' ? 'MONSTRY-X.apk' : 'MONSTRY-X-Setup.exe'));
    if (!arquivo) return;
    const adiado = Number(le('mx-av-att-adiado') || 0), versaoAdiada = Number(le('mx-av-att-versao') || 0);
    if (versaoAdiada === nova && Date.now() - adiado < 6 * 3600 * 1000) return;
    telaAtualizacao(nova, arquivo.browser_download_url);
  }
  // Instala sozinho quando o aplicativo sabe fazer isso: Windows (atualizador do aplicativo) ou Android (baixa e abre o instalador).
  const plugin = nome => window.Capacitor?.Plugins?.[nome];
  const sabeInstalarSozinho = () => plataforma() === 'android'
    ? Boolean(plugin('Filesystem') && plugin('FileOpener'))
    : Boolean(window.mxApp?.atualizar);
  const urlDoRepositorio = url => typeof url === 'string' && url.startsWith(`https://github.com/${REPO}/releases/download/`);

  async function instalarNoAndroid(url, progresso) {
    const F = plugin('Filesystem'), O = plugin('FileOpener');
    if (!urlDoRepositorio(url)) throw new Error('endereço inválido');
    let ouvinte = null;
    try { ouvinte = await F.addListener('progress', p => { if (p?.contentLength > 0) progresso(Math.min(100, Math.round(p.bytes * 100 / p.contentLength))); }); } catch (e) { /* sem barra */ }
    try {
      try { await F.deleteFile({path: 'MONSTRY-X.apk', directory: 'CACHE'}); } catch (e) { /* ainda não existia */ }
      await F.downloadFile({url, path: 'MONSTRY-X.apk', directory: 'CACHE', progress: true});
      const {uri} = await F.getUri({path: 'MONSTRY-X.apk', directory: 'CACHE'});
      await O.open({filePath: uri, contentType: 'application/vnd.android.package-archive', openWithDefault: true});
    } finally { try { ouvinte?.remove(); } catch (e) { /* ignora */ } }
  }
  async function instalarNoWindows(progresso) {
    try { window.mxApp.aoProgresso?.(progresso); } catch (e) { /* sem barra */ }
    const r = await window.mxApp.atualizar();
    if (!r?.ok) throw new Error(r?.motivo || 'falhou');
  }

  function telaAtualizacao(nova, url) {
    if ($('mxAtualizacao')) return;
    const sozinho = sabeInstalarSozinho();
    const fundo = el('div', '', 'mx-att-fundo'); fundo.id = 'mxAtualizacao';
    const tela = el('div', '', 'mx-att'); tela.setAttribute('role', 'dialog'); tela.setAttribute('aria-modal', 'true'); tela.setAttribute('aria-labelledby', 'mxAttTitulo');
    const titulo = el('h2', 'Atualização nova no aplicativo'); titulo.id = 'mxAttTitulo';
    const texto = el('p', sozinho
      ? 'Saiu uma versão nova do aplicativo MONSTRY X. Escolha Instalar agora para atualizar.'
      : 'Saiu uma versão nova do aplicativo MONSTRY X. Baixe e instale por cima da atual para receber as novidades.');
    const linha = el('div', '', 'mx-att-botoes');
    const baixar = el('button', sozinho ? 'Instalar agora' : 'Baixar agora', 'mx-att-baixar'); baixar.type = 'button';
    const depois = el('button', 'Depois', 'mx-att-depois'); depois.type = 'button';
    depois.addEventListener('click', () => { guarda('mx-av-att-adiado', String(Date.now())); guarda('mx-av-att-versao', String(nova)); fundo.remove(); });
    if (!sozinho) baixar.addEventListener('click', () => { window.open(url, '_blank'); fundo.remove(); });
    else baixar.addEventListener('click', async () => {
      // troca os botões por uma barrinha de progresso (elementos novos para a tradução pegar cada texto)
      const estado = el('p', 'Baixando a atualização…');
      const barra = el('div', '', 'mx-att-prog'), enche = el('i'); barra.append(enche);
      const numero = el('span', '', 'mx-att-num');
      const progresso = n => { enche.style.width = `${n}%`; numero.textContent = `${n}%`; };
      linha.remove(); texto.remove(); tela.append(estado, barra, numero);
      try {
        if (plataforma() === 'android') {
          await instalarNoAndroid(url, progresso);
          estado.remove(); barra.remove(); numero.remove();
          const fim = el('p', 'Quase lá! Toque em Instalar na tela do Android.'), dica = el('p', 'Se o Android perguntar, permita instalar apps desta fonte e volte ao MONSTRY X.', 'mx-att-dica');
          const ok = el('button', 'Fechar', 'mx-att-depois'); ok.type = 'button'; ok.addEventListener('click', () => fundo.remove());
          tela.append(fim, dica, ok);
        } else {
          await instalarNoWindows(n => { if (typeof n === 'number') progresso(n); });
          progresso(100); estado.replaceWith(el('p', 'Instalando… o aplicativo vai reabrir sozinho.'));
        }
      } catch (e) {
        estado.remove(); barra.remove(); numero.remove();
        const erro = el('p', 'Não deu para atualizar sozinho. Tente baixar pelo site.');
        const motivo = String(e?.message || '').replace(/\s+/g, ' ').trim().slice(0, 140);
        const site = el('button', 'Baixar pelo site', 'mx-att-baixar'); site.type = 'button';
        site.addEventListener('click', () => { window.open(url, '_blank'); fundo.remove(); });
        const ok = el('button', 'Fechar', 'mx-att-depois'); ok.type = 'button'; ok.addEventListener('click', () => fundo.remove());
        const l2 = el('div', '', 'mx-att-botoes'); l2.append(site, ok); tela.append(erro); if (motivo) { const det = el('p', '', 'mx-att-dica'); det.append(el('span', 'Detalhe técnico:'), document.createTextNode(' '), el('code', motivo, 'no-i18n')); tela.append(det); } tela.append(l2);
      }
    });
    linha.append(baixar, depois); tela.append(titulo, texto, linha); fundo.append(tela); document.body.append(fundo);
    baixar.focus();
  }

  // ---------- avisos do chat ----------
  let client = null, user = null, timer = null, ultimo = null, ciclo = 0, patchSair = false;
  const chaveUltimo = () => `mx-av-ult-${user?.id}`;
  const permitido = () => le('mx-av-on') === '1' || windowsApp();

  function abrirSala(sala) {
    window.mxIr?.($('social'));
    document.dispatchEvent(new CustomEvent('mx:abrir-sala', {detail: {sala: Number(sala)}}));
    $('social')?.scrollIntoView({behavior: 'smooth'});
  }
  function titulo(av) {
    if (av.tipo === 'direta') return av.autor;
    if (av.tipo === 'marcacao') return `${av.autor} marcou você${av.sala_nome ? ' em ' + av.sala_nome : ''}`;
    return `${av.sala_nome || 'Grupo'} · ${av.autor}`;
  }
  function avisar(tit, corpo, sala, id, foto) {
    const aberta = $('socialRoot')?.offsetParent !== null && document.documentElement.dataset.mxSala === String(sala);
    const vendo = document.visibilityState === 'visible' && document.hasFocus();
    if (vendo && aberta) return; // a conversa já está na sua frente
    if (vendo || nativo()) { caixa(tit, corpo, () => abrirSala(sala), false, foto); return; }
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        const n = new Notification(tit, {body: corpo, tag: `mx-${id || sala}`, icon: fotoValida(foto) || 'icones/icone-192.png'});
        n.onclick = () => { try { window.mxApp?.mostrar?.(); window.focus(); } catch (e) { /* segue */ } abrirSala(sala); n.close(); };
        return;
      } catch (e) { /* cai para a caixinha */ }
    }
    caixa(tit, corpo, () => abrirSala(sala), false, foto);
  }

  async function rodar() {
    if (!client || !user || !permitido()) return;
    const meu = ciclo;
    try {
      if (ultimo === null) {
        const guardado = Number(le(chaveUltimo()));
        const {data, error} = await client.rpc('mx_avisos_base');
        if (error) { if (error.code === 'PGRST202') return; throw error; }
        const base = Number(data) || 0;
        ultimo = guardado > 0 && guardado <= base ? guardado : base; guarda(chaveUltimo(), String(ultimo));
      }
      const {data, error} = await client.rpc('mx_avisos_novos', {p_depois: ultimo});
      if (error) { if (error.code === 'PGRST202') return; throw error; }
      if (meu !== ciclo) return;
      if (data?.length) {
        const agora = Date.now(), recentes = [], antigas = [];
        for (const av of data) (agora - new Date(av.criada).getTime() < 120000 ? recentes : antigas).push(av);
        ultimo = Math.max(ultimo, ...data.map(a => Number(a.id))); guarda(chaveUltimo(), String(ultimo));
        // Mensagens antigas (você estava fora): no celular o aviso já chegou pelo sistema; nos outros, um resumo só.
        if (antigas.length && !androidApp()) avisar('MONSTRY X', antigas.length === 1 ? '1 mensagem nova enquanto você estava fora' : `${antigas.length} mensagens novas enquanto você estava fora`, antigas.at(-1).sala, 'resumo');
        for (const av of recentes) avisar(titulo(av), av.corpo, av.sala, av.id, av.avatar);
      }
    } catch (e) { /* sem internet agora: tenta de novo no próximo ciclo */ }
    if (meu === ciclo) timer = setTimeout(rodar, 15000);
  }
  function parar() { ciclo++; clearTimeout(timer); timer = null; ultimo = null; }
  function iniciar() { parar(); if (client && user && permitido()) rodar(); }

  // ---------- celular: aviso do sistema com o aplicativo fechado ----------
  async function ligarPushCelular() {
    const P = window.Capacitor?.Plugins?.PushNotifications;
    if (!androidApp() || !P) return {ok: false, motivo: 'O aviso com o aplicativo fechado só funciona no aplicativo do Android.'};
    try {
      const perm = await P.requestPermissions();
      if (perm.receive !== 'granted') return {ok: false, motivo: 'O celular não deixou o MONSTRY X mandar avisos. Ligue em Configurações do Android > Aplicativos > MONSTRY X > Notificações.'};
      // canal de alta importância: faz o aviso vibrar, tocar e aparecer em cima da tela
      try { await P.createChannel({id: 'avisos', name: 'Avisos do chat', description: 'Mensagens diretas, marcações e grupos', importance: 5, visibility: 0, sound: 'default', vibration: true, lights: true, lightColor: '#e0122a'}); } catch (e) { /* canal já existe ou aparelho antigo */ }
      if (!ligarPushCelular.ouvindo) {
        ligarPushCelular.ouvindo = true;
        P.addListener('registration', async t => { guarda('mx-push-token', t.value); try { await client?.rpc('mx_push_registrar', {p_token: t.value, p_plataforma: 'android'}); } catch (e) { /* tenta na próxima vez */ } });
        P.addListener('registrationError', () => { guarda('mx-push-token', null); });
        P.addListener('pushNotificationActionPerformed', a => { const sala = a?.notification?.data?.sala; if (sala) abrirSala(sala); });
      }
      await P.register();
      return {ok: true};
    } catch (e) { return {ok: false, motivo: 'Este aplicativo ainda não foi preparado para avisos com o app fechado (falta a chave do Firebase).'}; }
  }
  async function tirarEndereco() {
    const token = le('mx-push-token');
    if (token && client) { try { await client.rpc('mx_push_remover', {p_token: token}); } catch (e) { /* ignora */ } }
    guarda('mx-push-token', null);
  }

  async function ligarNesteAparelho() {
    if (androidApp()) { const r = await ligarPushCelular(); if (!r.ok) return r; guarda('mx-av-on', '1'); iniciar(); return {ok: true}; }
    if (!('Notification' in window)) return {ok: false, motivo: 'Este navegador não tem avisos do sistema. Use o aplicativo do Windows ou do Android.'};
    const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    if (perm !== 'granted') return {ok: false, motivo: 'Os avisos foram bloqueados. Libere as notificações do site nas configurações do navegador.'};
    guarda('mx-av-on', '1'); iniciar(); return {ok: true};
  }
  function desligarNesteAparelho() { guarda('mx-av-on', null); parar(); if (androidApp()) tirarEndereco(); }

  // ---------- painel "Avisos" (aba dentro de Conversas) ----------
  window.mxAvisosPainel = async function painel(body, cli) {
    const c = cli || client;
    const caixaPainel = el('div', '', 'mx-avisos-painel');
    caixaPainel.append(el('h3', 'Avisos no seu aparelho'));
    const estado = el('p', '', 'mx-avisos-estado'); const msg = el('p', '', 'auth-message'); msg.setAttribute('role', 'status');
    const botoes = el('div', '', 'mx-avisos-botoes');
    const lista = el('div', '', 'mx-avisos-lista');
    let prefs = {diretas: true, marcacoes: true, grupos: true, atualizacoes: true};
    const pinta = () => {
      const ligado = permitido();
      estado.textContent = ligado
        ? (windowsApp() ? 'Avisos ligados. Com a janela fechada, o MONSTRY X continua perto do relógio e avisa por lá.' : androidApp() ? 'Avisos ligados neste celular, mesmo com o aplicativo fechado.' : 'Avisos ligados neste navegador (só enquanto o site estiver aberto).')
        : 'Avisos desligados neste aparelho.';
      botoes.replaceChildren();
      const liga = el('button', ligado ? 'Desligar neste aparelho' : 'Ligar neste aparelho', ligado ? 'chip' : 'chip selected'); liga.type = 'button';
      liga.addEventListener('click', async () => { msg.textContent = ''; if (ligado) desligarNesteAparelho(); else { const r = await ligarNesteAparelho(); if (!r.ok) { msg.textContent = r.motivo; msg.className = 'auth-message error'; } } pinta(); });
      botoes.append(liga);
      if (ligado) {
        const teste = el('button', 'Testar aviso', 'chip'); teste.type = 'button';
        teste.addEventListener('click', () => { const antes = document.documentElement.dataset.mxSala; document.documentElement.dataset.mxSala = ''; caixa('MONSTRY X', 'Este é um aviso de teste.', null); if (!nativo() && 'Notification' in window && Notification.permission === 'granted') { try { new Notification('MONSTRY X', {body: 'Este é um aviso de teste.', icon: 'icones/icone-192.png'}); } catch (e) { /* ignora */ } } document.documentElement.dataset.mxSala = antes || ''; });
        botoes.append(teste);
      }
    };
    const opcao = (chave, rotulo) => {
      const linha = el('label', '', 'mx-avisos-opcao'); const cx = el('input'); cx.type = 'checkbox'; cx.checked = prefs[chave];
      cx.addEventListener('change', async () => {
        prefs[chave] = cx.checked; if (chave === 'atualizacoes') guarda('mx-av-att', cx.checked ? null : '0');
        const {error} = await c.rpc('mx_aviso_prefs_set', {p_diretas: prefs.diretas, p_marcacoes: prefs.marcacoes, p_grupos: prefs.grupos, p_atualizacoes: prefs.atualizacoes});
        msg.textContent = error ? 'Não foi possível salvar. Tente de novo.' : 'Opções salvas.'; msg.className = `auth-message ${error ? 'error' : ''}`.trim();
      });
      linha.append(cx, el('span', rotulo)); lista.append(linha);
    };
    caixaPainel.append(estado, botoes, el('h3', 'O que avisar'), lista, msg,
      el('p', 'Dica: escreva @ e o nome da pessoa numa mensagem para marcar. Ex.: @Kong', 'mx-avisos-dica'));
    body.replaceChildren(caixaPainel);
    pinta();
    const {data, error} = await c.rpc('mx_aviso_prefs_get');
    if (error) { msg.textContent = error.code === 'PGRST202' ? 'Os avisos ainda não foram ligados no banco (rode o avisos.sql).' : 'Não foi possível carregar as opções.'; msg.className = 'auth-message error'; return; }
    if (data?.[0]) prefs = {...prefs, ...data[0]};
    guarda('mx-av-att', prefs.atualizacoes ? null : '0');
    opcao('diretas', 'Conversas diretas (mensagem só pra mim)');
    opcao('marcacoes', 'Quando me marcarem com @nome');
    opcao('grupos', 'Qualquer mensagem dos grupos em que estou');
    opcao('atualizacoes', 'Atualização nova do aplicativo');
  };

  // ---------- liga tudo ----------
  document.addEventListener('mx:profile', async e => {
    const {client: cli, user: usr} = e.detail || {};
    const mudou = (usr?.id || null) !== (user?.id || null);
    client = cli || client; user = usr || null;
    if (!mudou) return;
    parar();
    if (!user) return;
    if (!patchSair && client?.auth?.signOut) {
      patchSair = true; const original = client.auth.signOut.bind(client.auth);
      client.auth.signOut = async (...args) => { await tirarEndereco(); return original(...args); };
    }
    if (windowsApp() && le('mx-av-on') === null) guarda('mx-av-on', '1');
    if (androidApp() && le('mx-av-on') === '1') ligarPushCelular();
    iniciar();
  });
  if (dentroDoApp()) { setTimeout(conferirAtualizacao, 4000); setInterval(conferirAtualizacao, 30 * 60 * 1000); }
})();
