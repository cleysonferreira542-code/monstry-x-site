// MONSTRY X — Biblioteca de Mods (parte 2, etapa 1).
// Um mod é só um tema (cores, fonte e cantos). Não existe código de mod: nada de ninguém roda no seu navegador.
(() => {
  const secao = document.getElementById('mods-site');
  if (!secao) return;
  const url = window.MONSTRY_SUPABASE_URL, key = window.MONSTRY_SUPABASE_ANON_KEY;
  const el = (tag, text, className) => { const n = document.createElement(tag); if (text !== undefined && text !== null && text !== '') n.textContent = text; if (className) n.className = className; return n; };
  const COR = /^#[0-9a-fA-F]{6}$/;
  const CAMPOS = [['fundo', 'Fundo', '--bg'], ['painel', 'Painéis', '--panel'], ['painel2', 'Painéis 2', '--panel2'], ['linha', 'Linhas', '--line'], ['texto', 'Texto', '--text'], ['suave', 'Texto suave', '--muted'], ['destaque', 'Destaque', '--red']];
  const FONTES = ['Inter', 'Barlow Condensed', 'Arial', 'Georgia', 'Trebuchet MS', 'Courier New', 'Verdana', 'Tahoma', 'Times New Roman', 'Impact', 'Palatino Linotype', 'Segoe UI', 'Comic Sans MS', 'system-ui'];
  // Opções de "personalizar tudo": chave, nome, valores permitidos [valor, rótulo]. Tudo é só dado, nenhum código.
  const OPCOES = [
    ['fundo_estilo', 'Fundo da página', [['liso', 'Liso'], ['grade', 'Grade'], ['pontos', 'Pontos'], ['listras', 'Listras']]],
    ['cards', 'Tamanho dos cards do catálogo', [['compacto', 'Pequenos (mais por linha)'], ['normal', 'Normal'], ['grande', 'Grandes (menos por linha)']]],
    ['intro', 'Tela de início (abertura)', [['normal', 'Mostrar'], ['pular', 'Pular sempre']]],
    ['animacoes', 'Animações', [['normal', 'Ligadas'], ['desligada', 'Desligadas']]],
    ['brilho', 'Brilho e sombras', [['normal', 'Normal'], ['sem', 'Sem brilho']]],
    ['capa', 'Anéis da capa', [['normal', 'Mostrar'], ['sem_aneis', 'Esconder']]]];
  // Etapas Tela inicial, Música e Interface: também só dados (textos curtos sem símbolos de código, cores, e opções de uma lista).
  const SEL_EXTRA = {inicio_ritmo: ['normal', 'rapido'], musica_ligada: ['sim', 'nao'], musica_modo: ['lista', 'uma', 'aleatorio'], ui_botoes: ['normal', 'redondos', 'quadrados'], ui_bordas: ['finas', 'normal', 'grossas'], ui_espaco: ['compacto', 'normal', 'amplo'], ui_barra: ['normal', 'compacta']};
  const UI_ATTR = {ui_botoes: 'data-mx-ui-botoes', ui_bordas: 'data-mx-ui-bordas', ui_espaco: 'data-mx-ui-espaco', ui_barra: 'data-mx-ui-barra'};
  const TEXTO_OK = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.trim().length <= max && !/[<>&"`\\{}$\u0000-\u001f]/.test(v);
  const ESTADO = {pendente: 'EM ANÁLISE', aprovado: 'APROVADO', rejeitado: 'REJEITADO', ajustes: 'PEDIU AJUSTES'};
  let client = null, profile = null, lista = null, aba = 'mod', erro = '';
  const equipe = () => ['ADM', 'Desenvolvedor'].includes(profile?.role);
  const guarda = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* sem armazenamento */ } };
  const le = k => { try { return localStorage.getItem(k); } catch { return null; } };

  // ---------- aplicar tema no site (só neste navegador; dá para voltar ao normal) ----------
  const escurece = hex => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.68).toString(16).padStart(2, '0')).join('');
  const ABAS = [['official', 'Oficial'], ['unofficial', 'Não oficial'], ['community', 'Comunidade'], ['absolutos', 'Absolutos'], ['armas', 'Armas dos humanos'], ['circulo', 'Círculo de Fogo'], ['gamera', 'Gamera'], ['monarch', 'Monarch'], ['monsterverse', 'Monsterverse'], ['hq', 'Quadrinhos de Godzilla']];
  const ID_FICHA = /^(MX|NO|COM)-\d{1,6}$/;
  function limpaFichas(f) { // só passa o que é seguro (o servidor confere de novo)
    if (!f || typeof f !== 'object') return null;
    const out = {escopo: f.escopo === 'marcadas' ? 'marcadas' : 'todas', ids: [], abas: [], por: {}};
    if (Array.isArray(f.ids)) out.ids = [...new Set(f.ids.filter(x => typeof x === 'string' && ID_FICHA.test(x)))].slice(0, 300);
    if (Array.isArray(f.abas)) out.abas = f.abas.filter(x => ABAS.some(a => a[0] === x));
    if (f.por && typeof f.por === 'object') for (const [id, o] of Object.entries(f.por).slice(0, 300)) {
      if (!ID_FICHA.test(id) || !o || typeof o !== 'object') continue;
      const e = {}; for (const k of ['destaque', 'fundo', 'texto']) if (COR.test(o[k] || '')) e[k] = o[k];
      if (FONTES.includes(o.fonte)) e.fonte = o.fonte;
      if (/^\d{1,2}$/.test(String(o.raio ?? '')) && +o.raio <= 24) e.raio = String(o.raio);
      if (Object.keys(e).length) out.por[id] = e;
    }
    return out;
  }
  function limpa(tema) {
    const out = {}; if (!tema || typeof tema !== 'object') return out;
    for (const [k] of CAMPOS) if (COR.test(tema[k] || '')) out[k] = tema[k];
    if (FONTES.includes(tema.fonte)) out.fonte = tema.fonte;
    if (FONTES.includes(tema.fonte_titulo)) out.fonte_titulo = tema.fonte_titulo;
    if (/^\d{2,3}$/.test(String(tema.escala ?? '')) && +tema.escala >= 85 && +tema.escala <= 125) out.escala = String(tema.escala);
    for (const [k, , vals] of OPCOES) if (vals.some(([v]) => v === tema[k])) out[k] = tema[k];
    const fi = limpaFichas(tema.fichas); if (fi && (fi.escopo === 'marcadas' || fi.ids.length || fi.abas.length || Object.keys(fi.por).length)) out.fichas = fi;
    if (/^\d{1,2}$/.test(String(tema.raio ?? '')) && +tema.raio <= 24) out.raio = String(tema.raio);
    for (const [k, vals] of Object.entries(SEL_EXTRA)) if (vals.includes(tema[k])) out[k] = tema[k];
    if (TEXTO_OK(tema.inicio_titulo, 24)) out.inicio_titulo = tema.inicio_titulo.trim();
    if (TEXTO_OK(tema.inicio_botao, 20)) out.inicio_botao = tema.inicio_botao.trim();
    if (COR.test(tema.inicio_cor || '')) out.inicio_cor = tema.inicio_cor;
    if (/^[a-z0-9]{3,16}$/.test(tema.musica_faixa || '')) out.musica_faixa = tema.musica_faixa;
    if (/^\d{1,3}$/.test(String(tema.musica_volume ?? '')) && +tema.musica_volume <= 100) out.musica_volume = String(tema.musica_volume);
    return out;
  }
  // ---------- estilo por ficha (cards do catálogo e ficha aberta) ----------
  let obsF = [], fichasAtivas = null, baseF = null;
  function estilizaEl(no, base, por) { // aplica cores/fonte/cantos só neste elemento
    if (!no.dataset.mxf) no.dataset.mxf = no.getAttribute('style') || '-';
    const st = no.style, t = {...(base || {}), ...(por || {})};
    const mapa = {painel: 'background', texto: 'color', linha: 'borderColor'};
    for (const [k, , v] of CAMPOS) if (t[k]) st.setProperty(v, t[k]);
    if (t.painel) st.background = t.painel; if (t.texto) st.color = t.texto; if (t.linha) st.borderColor = t.linha;
    if (por?.fundo) st.background = por.fundo; if (por?.texto) st.color = por.texto;
    if (t.destaque) { st.setProperty('--red', t.destaque); st.setProperty('--red2', escurece(t.destaque)); st.borderColor = t.destaque; }
    if (t.fonte) st.fontFamily = `'${t.fonte}', Inter, Arial, sans-serif`;
    if (t.raio) st.borderRadius = `${t.raio}px`;
    void mapa;
  }
  function soltaEl(no) { if (no.dataset.mxf === undefined) return; const o = no.dataset.mxf; o === '-' ? no.removeAttribute('style') : no.setAttribute('style', o); delete no.dataset.mxf; }
  function abasDe(id) { try { return Object.keys(creatures).filter(a => creatures[a].some(c => c.id === id)); } catch { return []; } }
  function pintaFichas() {
    const f = fichasAtivas; if (!f) return;
    const trata = (no, id) => {
      if (!id) return; const marcada = f.ids.includes(id) || abasDe(id).some(a => f.abas.includes(a));
      const base = f.escopo === 'marcadas' ? (marcada ? baseF : null) : null, por = f.por[id];
      if (base || por) estilizaEl(no, base, por); else soltaEl(no);
    };
    document.querySelectorAll('#catalogGrid .creature-card').forEach(c => trata(c, c.querySelector('[data-creature]')?.dataset.creature));
    const painel = document.querySelector('#detailModal .detail-panel'), reg = document.getElementById('detailRecord')?.textContent.match(/REGISTRO\s+((?:MX|NO|COM)-\d+)/);
    if (painel) { if (reg && !document.getElementById('detailModal').hidden) trata(painel, reg[1]); else soltaEl(painel); }
  }
  function ligaFichas(f, base) {
    fichasAtivas = f; baseF = base; pintaFichas();
    const alvo = (no, op) => { if (!no) return; const o = new MutationObserver(() => pintaFichas()); o.observe(no, op); obsF.push(o); };
    alvo(document.getElementById('catalogGrid'), {childList: true});
    alvo(document.getElementById('detailRecord'), {childList: true, characterData: true, subtree: true});
    alvo(document.getElementById('detailModal'), {attributes: true, attributeFilter: ['hidden']});
  }
  function desligaFichas() {
    obsF.forEach(o => o.disconnect()); obsF = []; fichasAtivas = null; baseF = null;
    document.querySelectorAll('[data-mxf]').forEach(soltaEl);
  }
  function tira() {
    desligaFichas();
    const raiz = document.documentElement;
    for (const [, , v] of CAMPOS) raiz.style.removeProperty(v);
    raiz.style.removeProperty('--red2'); raiz.style.removeProperty('--mx-fonte'); raiz.style.removeProperty('--mx-raio');
    document.body.classList.remove('mx-mod-fonte', 'mx-mod-raio');
    raiz.style.removeProperty('--mx-ft'); raiz.style.removeProperty('--mx-escala'); document.body.style.removeProperty('zoom');
    for (const a of [...Object.values(UI_ATTR), 'data-mx-ft', 'data-mx-fundo', 'data-mx-cards', 'data-mx-animacoes', 'data-mx-brilho', 'data-mx-capa']) raiz.removeAttribute(a);
  }
  function aplica(tema) {
    tira(); const t = limpa(tema), raiz = document.documentElement;
    const soFichas = t.fichas?.escopo === 'marcadas'; // cores, fontes e cantos valem só nas fichas marcadas
    if (!soFichas) {
      for (const [k, , v] of CAMPOS) if (t[k]) raiz.style.setProperty(v, t[k]);
      if (t.destaque) raiz.style.setProperty('--red2', escurece(t.destaque));
      if (t.fonte) { raiz.style.setProperty('--mx-fonte', `'${t.fonte}'`); document.body.classList.add('mx-mod-fonte'); }
      if (t.raio) { raiz.style.setProperty('--mx-raio', `${t.raio}px`); document.body.classList.add('mx-mod-raio'); }
      if (t.fonte_titulo) { raiz.style.setProperty('--mx-ft', `'${t.fonte_titulo}'`); raiz.setAttribute('data-mx-ft', '1'); }
    }
    if (t.fichas) { const b = {}; for (const k of [...CAMPOS.map(c => c[0]), 'fonte', 'raio']) if (t[k]) b[k] = t[k]; ligaFichas(t.fichas, b); }
    if (t.escala && t.escala !== '100') { document.body.style.zoom = String(+t.escala / 100); raiz.style.setProperty('--mx-escala', String(+t.escala / 100)); } // --mx-escala: os perfis desfazem o zoom
    for (const [k, a] of Object.entries(UI_ATTR)) if (t[k]) raiz.setAttribute(a, t[k]);
    const attr = {fundo_estilo: 'data-mx-fundo', cards: 'data-mx-cards', animacoes: 'data-mx-animacoes', brilho: 'data-mx-brilho', capa: 'data-mx-capa'};
    for (const [k, a] of Object.entries(attr)) if (t[k]) raiz.setAttribute(a, t[k]);
  }
  function ativa(mod) { aplica(mod.theme); guarda('mx-mod-ativo', JSON.stringify({id: mod.id, name: mod.name, theme: limpa(mod.theme)})); barra(); }
  function normal() { tira(); guarda('mx-mod-ativo', null); barra(); }
  try { const salvo = JSON.parse(le('mx-mod-ativo') || 'null'); if (salvo?.theme) aplica(salvo.theme); } catch { /* ignora */ }

  // ---------- dados ----------
  async function carrega() {
    erro = '';
    try {
      const r = client ? await client.rpc('mx_mod_list') : await fetch(`${url}/rest/v1/rpc/mx_mod_list`, {method: 'POST', headers: {apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json'}, body: '{}'}).then(async x => x.ok ? {data: await x.json()} : {error: {message: 'sem tabela'}});
      if (r.error) throw r.error; lista = r.data || [];
    } catch { lista = null; erro = 'A biblioteca ainda não foi ativada no Supabase (falta rodar o mods.sql).'; }
    desenha();
  }
  const rpc = async (nome, args) => { if (!client) throw new Error('Entre na sua conta.'); const r = await client.rpc(nome, args); if (r.error) throw r.error; return r.data; };
  const msg = e => /^MX:/.test(e?.message || '') ? e.message.slice(4).trim() : 'Não deu certo. Tente de novo.';

  // ---------- peças visuais ----------
  function amostras(tema) {
    const t = limpa(tema), box = el('div', '', 'mxmod-cores');
    for (const [k, nome] of CAMPOS) if (t[k]) { const s = el('i'); s.style.background = t[k]; s.title = nome; box.append(s); }
    if (t.fonte) { const f = el('b', 'Aa'); f.style.fontFamily = t.fonte; f.title = 'Fonte ' + t.fonte; box.append(f); }
    if (t.fonte_titulo) { const f = el('b', 'Tt'); f.style.fontFamily = t.fonte_titulo; f.title = 'Fonte dos títulos ' + t.fonte_titulo; box.append(f); }
    const extras = ['escala', ...OPCOES.map(o => o[0]), ...Object.keys(UI_ATTR), 'inicio_titulo', 'inicio_botao', 'inicio_cor', 'inicio_ritmo', 'musica_ligada', 'musica_faixa', 'musica_modo', 'musica_volume'].filter(k => t[k] && !(k === 'escala' && t[k] === '100')).length;
    if (extras) { const e = el('small', `+${extras} ajustes`); e.className = 'mxmod-suave'; box.append(e); }
    return box;
  }
  const estrelas = n => n ? `★ ${Number(n).toFixed(1)}` : '★ —';
  function janela(titulo) {
    const fundo = el('div', '', 'mxmod-fundo'), caixa = el('div', '', 'mxmod-janela'); caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-modal', 'true');
    const x = el('button', '×', 'mxmod-x'); x.type = 'button'; x.setAttribute('aria-label', 'Fechar');
    const fecha = () => { fundo.remove(); document.removeEventListener('keydown', tecla); }; const tecla = e => { if (e.key === 'Escape') fecha(); };
    x.addEventListener('click', fecha); fundo.addEventListener('click', e => { if (e.target === fundo) fecha(); }); document.addEventListener('keydown', tecla);
    caixa.append(x, el('h3', titulo)); fundo.append(caixa); document.body.append(fundo); return {caixa, fecha};
  }
  const noApp = () => typeof window.mxApp?.atualizar === 'function' || /MONSTRYXApp/.test(navigator.userAgent) || !!window.Capacitor?.isNativePlatform?.();
  function baixa(mod) {
    const arq = {mxmod: 1, id: mod.id, nome: mod.name, criador: mod.creator, versao: mod.version, modo: mod.mode, tema: limpa(mod.theme)};
    const texto = JSON.stringify(arq, null, 2);
    const conta = () => (client ? client.rpc('mx_mod_download', {p_id: mod.id}) : fetch(`${url}/rest/v1/rpc/mx_mod_download`, {method: 'POST', headers: {apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json'}, body: JSON.stringify({p_id: mod.id})})).then?.(() => {}, () => {});
    if (window.mxApp?.salvarMod) { // aplicativo do PC: abre a pasta dos mods para salvar
      window.mxApp.salvarMod(mod.name, texto).then(r => { if (r?.ok) { conta(); listaPasta(); } }).catch(() => {});
      return;
    }
    const blob = new Blob([texto], {type: 'application/json'}); // celular: baixa o arquivo normal e usa o botão "Usar mod baixado"
    const a = el('a'); a.href = URL.createObjectURL(blob); a.download = (mod.name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'mod') + '.mxmod';
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); conta();
  }
  function avisoSite(mod) { // no site: manda o mod para o aplicativo, que guarda na pasta dos mods
    const arq = {mxmod: 1, id: mod.id, nome: mod.name, criador: mod.creator, versao: mod.version, modo: mod.mode, tema: limpa(mod.theme)};
    const bytes = new TextEncoder().encode(JSON.stringify(arq)); let bin = ''; for (const x of bytes) bin += String.fromCharCode(x);
    const d = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    (client ? client.rpc('mx_mod_download', {p_id: mod.id}) : fetch(`${url}/rest/v1/rpc/mx_mod_download`, {method: 'POST', headers: {apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json'}, body: JSON.stringify({p_id: mod.id})})).then?.(() => {}, () => {});
    if (d.length < 20000) location.href = `monstryx://mod?d=${d}`;
    const {caixa, fecha} = janela('MONSTRY X');
    caixa.append(el('p', 'Pronto, mod baixado! Abra o aplicativo e ative o mod.', 'mxmod-grande'),
      el('p', 'Se o aplicativo não abriu, ele ainda não está instalado neste computador. Veja a aba Aplicativos.', 'mxmod-suave'));
    const ok = el('button', 'Ok', 'button button-primary'); ok.type = 'button'; ok.addEventListener('click', fecha); caixa.append(ok);
  }
  function detalhe(mod) {
    const {caixa} = janela(mod.name);
    caixa.append(el('p', `${mod.kind === 'ferramenta' ? 'FERRAMENTA' : mod.mode === 'total' ? 'MOD · PERSONALIZAR TUDO' : 'MOD · SÓ VISUAL'}  ·  v${mod.version}  ·  por ${mod.creator}`, 'mxmod-meta'), el('p', mod.summary));
    if (mod.description) caixa.append(el('p', mod.description, 'mxmod-suave'));
    if (mod.kind === 'mod') {
      caixa.append(amostras(mod.theme));
      caixa.append(el('p', mod.mode === 'total' ? 'Modo "personalizar tudo": no aplicativo, muda a aparência inteira.' : 'Modo "só visual": muda apenas os visuais, por cima do que já existe.', 'mxmod-suave'));
    }
    caixa.append(el('p', `${estrelas(mod.rating)}  (${mod.votes} ${Number(mod.votes) === 1 ? 'avaliação' : 'avaliações'})  ·  ${mod.downloads} downloads`, 'mxmod-meta'));
    const linha = el('div', '', 'mxmod-botoes');
    if (mod.kind === 'mod') {
      const bx = Object.assign(el('button', 'Baixar mod', 'button button-primary'), {type: 'button'});
      bx.addEventListener('click', () => { if (noApp()) { baixa(mod); document.querySelectorAll('.mxmod-fundo').forEach(n => n.remove()); } else avisoSite(mod); }); linha.append(bx);
    } else if (mod.link && /^https:\/\//.test(mod.link)) {
      const a = el('a', 'Abrir ferramenta', 'button button-primary'); a.href = mod.link; a.target = '_blank'; a.rel = 'noopener noreferrer'; linha.append(a);
    }
    if (equipe() && mod.id) { // a equipe pode tirar do ar ou apagar
      const tira = Object.assign(el('button', 'Tirar do ar (equipe)', 'button button-ghost'), {type: 'button'});
      tira.addEventListener('click', async () => { tira.disabled = true; try { await rpc('mx_mod_unpublish', {p_id: mod.id, p_note: 'A equipe tirou do ar para ajustes.'}); document.querySelectorAll('.mxmod-fundo').forEach(n => n.remove()); await carrega(); } catch (x) { tira.disabled = false; tira.textContent = msg(x); } });
      linha.append(tira);
    }
    caixa.append(linha);
    if (profile && mod.creator !== profile.username) { // avaliar
      const av = el('div', '', 'mxmod-estrelas'); av.append(el('span', 'Sua nota:'));
      for (let i = 1; i <= 5; i += 1) { const e = el('button', '★'); e.type = 'button'; e.setAttribute('aria-label', `${i} de 5`); e.addEventListener('click', async () => { try { await rpc('mx_mod_rate', {p_id: mod.id, p_stars: i}); av.textContent = 'Obrigado pela nota!'; carrega(); } catch (x) { av.textContent = msg(x); } }); av.append(e); }
      caixa.append(av);
    } else if (!profile) caixa.append(el('p', 'Entre na sua conta para avaliar.', 'mxmod-suave'));
  }

  // ---------- tela principal ----------
  let raiz = null, ativo = null;
  function barra() {
    if (!raiz) return; ativo.textContent = '';
    let salvo = null; try { salvo = JSON.parse(le('mx-mod-ativo') || 'null'); } catch { /* ignora */ }
    ativo.hidden = !salvo; if (!salvo) return;
    const b = el('button', 'Voltar ao normal', 'button button-ghost'); b.type = 'button'; b.addEventListener('click', normal);
    ativo.append(el('span', `Visual do mod "${salvo.name}" ligado neste navegador.`), b);
  }
  function desenha() {
    if (!raiz) return;
    const topo = raiz.querySelector('.mxmod-lista'); topo.textContent = '';
    if (erro) { topo.append(el('p', erro, 'mxmod-suave')); return; }
    const itens = (lista || []).filter(m => m.kind === aba);
    if (!itens.length) { topo.append(el('p', aba === 'mod' ? 'Ainda não há mods aprovados. Seja o primeiro a enviar o seu!' : 'Ainda não há ferramentas publicadas.', 'mxmod-suave')); }
    for (const m of itens) {
      const c = el('button', '', 'mxmod-card'); c.type = 'button';
      c.append(el('span', `${m.kind === 'ferramenta' ? 'FERRAMENTA' : m.mode === 'total' ? 'PERSONALIZAR TUDO' : 'SÓ VISUAL'} · v${m.version}`, 'mxmod-meta'), el('strong', m.name), el('span', m.summary, 'mxmod-suave'));
      if (m.kind === 'mod') c.append(amostras(m.theme));
      c.append(el('span', `por ${m.creator}  ·  ${estrelas(m.rating)}  ·  ${m.downloads} ⬇`, 'mxmod-meta'));
      c.addEventListener('click', () => detalhe(m)); topo.append(c);
    }
    if (aba === 'ferramenta') painelEnvio(); else envio.textContent = ''; // criar e enviar mods fica na aba de ferramentas; a aba Mods só mostra os mods publicados
  }

  // ---------- criar e enviar mod, meus envios e análise ----------
  let envio = null;
  // ---------- Criador de mods no estilo HUD (4 etapas) ----------
  const NS = 'http://www.w3.org/2000/svg';
  function anel(tipo) { // enfeites circulares do painel
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('class', 'mxhud-anel'); s.setAttribute('aria-hidden', 'true');
    const c = (r, extra) => { const x = document.createElementNS(NS, 'circle'); x.setAttribute('cx', 50); x.setAttribute('cy', 50); x.setAttribute('r', r); x.setAttribute('fill', 'none'); x.setAttribute('stroke', 'currentColor'); for (const [k, v] of Object.entries(extra)) x.setAttribute(k, v); s.append(x); };
    c(44, {'stroke-width': 2, 'stroke-dasharray': tipo === 1 ? '70 206' : tipo === 2 ? '3 6' : '150 126', transform: 'rotate(-90 50 50)'}); c(30, {'stroke-width': 1.5, opacity: .7}); c(4, {'stroke-width': 2});
    return s;
  }
  function onda() {
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 120 50'); s.setAttribute('class', 'mxhud-onda'); s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(NS, 'polyline'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', 1.6);
    p.setAttribute('points', Array.from({length: 40}, (_, i) => `${i * 3},${25 + Math.sin(i * .9) * Math.sin(i * .21) * 20}`).join(' ')); s.append(p); return s;
  }
  function painelEnvio(edit) {
    envio.textContent = '';
    if (!profile) { envio.append(el('p', 'Entre na sua conta para criar e enviar seus mods.', 'mxmod-suave')); return; }
    const ETAPAS = ['DADOS', 'CORES', 'ESTILO', 'FICHAS', 'INÍCIO', 'MÚSICA', 'INTERFACE', 'ENVIAR'], FIM = ETAPAS.length - 1;
    const hud = el('div', '', 'mxhud'), topo = el('div', '', 'mxhud-topo');
    topo.append(el('span', edit ? `EDITANDO: ${edit.name}` : 'CRIADOR DE MODS'), el('small', `MONSTRY X // ETAPA 1 DE ${ETAPAS.length}`));
    const corpo = el('div', '', 'mxhud-corpo'), abas = el('div', '', 'mxhud-abas'), cen = el('div', '', 'mxhud-centro');
    const f = el('form', '', 'mxhud-form'); f.noValidate = true;
    const panes = ETAPAS.map((n, i) => { const p = el('section', '', 'mxhud-pane'); p.dataset.etapa = String(i); p.hidden = i > 0; return p; });
    const campo = (pane, rot, no) => { const l = el('label', rot); l.append(no); pane.append(l); return no; };
    // etapa 1: dados
    const nome = campo(panes[0], 'Nome do mod', Object.assign(el('input'), {type: 'text', maxLength: 60}));
    const resumo = campo(panes[0], 'Resumo (uma frase)', Object.assign(el('input'), {type: 'text', maxLength: 160}));
    const desc = campo(panes[0], 'Descrição (opcional)', Object.assign(el('textarea'), {rows: 3, maxLength: 2000}));
    const versao = campo(panes[0], 'Versão', Object.assign(el('input'), {type: 'text', value: '1.0', maxLength: 11}));
    const modo = el('select'); for (const [v, t] of [['visual', 'Só visual (muda só as cores)'], ['total', 'Personalizar tudo (cores, fontes, telas e mais)']]) modo.append(Object.assign(el('option', t), {value: v})); campo(panes[0], 'Modo', modo);
    if (edit) { nome.value = edit.name; resumo.value = edit.summary; desc.value = edit.description || ''; versao.value = edit.version; modo.value = edit.mode; }
    let tipo = null, link = null;
    if (equipe()) {
      tipo = el('select'); for (const [v, t] of [['mod', 'Mod (um visual que as pessoas baixam e usam)'], ['ferramenta', 'Ferramenta (só um link de programa externo, NÃO é um visual)']]) tipo.append(Object.assign(el('option', t), {value: v})); campo(panes[0], 'Tipo (equipe)', tipo);
      link = campo(panes[0], 'Link da ferramenta (https, só para ferramenta)', Object.assign(el('input'), {type: 'url', maxLength: 500, placeholder: 'https://'}));
      if (edit) { tipo.value = edit.kind; link.value = edit.link || ''; }
    }
    // etapa 2: cores
    const cores = {}, grade = el('div', '', 'mxmod-grade'), css = getComputedStyle(document.documentElement);
    for (const [k, rot, v] of CAMPOS) {
      const l = el('label', rot), i = el('input'); i.type = 'color'; const atual = css.getPropertyValue(v).trim(); i.value = COR.test(atual) ? atual : '#000000'; i.dataset.mexeu = ''; if (edit?.theme?.[k]) { i.value = edit.theme[k]; i.dataset.mexeu = '1'; } i.addEventListener('input', () => { i.dataset.mexeu = '1'; prev(); }); cores[k] = i; l.append(i); grade.append(l);
    }
    panes[1].append(el('p', 'Mexa só nas cores que quiser mudar. As outras ficam como estão.', 'mxmod-suave'), grade);
    // etapa 3: estilo
    const lista = (rot, vals) => { const x = el('select'); x.append(Object.assign(el('option', rot), {value: ''})); for (const [v, t] of vals) x.append(Object.assign(el('option', t), {value: v})); return x; };
    const fonte = lista('Fonte do site (padrão)', FONTES.map(x => [x, x])), fonteT = lista('Fonte dos títulos (padrão)', FONTES.map(x => [x, x]));
    const raio = Object.assign(el('input'), {type: 'range', min: 0, max: 24, value: 8}); raio.dataset.mexeu = ''; raio.addEventListener('input', () => { raio.dataset.mexeu = '1'; prev(); });
    const escala = Object.assign(el('input'), {type: 'range', min: 85, max: 125, value: 100}); escala.dataset.mexeu = ''; escala.addEventListener('input', () => { escala.dataset.mexeu = '1'; prev(); });
    panes[2].append(el('p', 'Tudo aqui só vale no modo "Personalizar tudo". O que você não mexer fica como está no site.', 'mxmod-suave'));
    campo(panes[2], 'Fonte do site', fonte); campo(panes[2], 'Fonte dos títulos', fonteT); campo(panes[2], 'Arredondamento dos cantos', raio); campo(panes[2], 'Tamanho geral da tela (85% a 125%)', escala);
    panes[2].append(el('p', (CSS.supports('zoom', '1.1') ? 'Atenção: o tamanho geral da tela só funciona em navegadores novos (Chrome, Edge, Opera e Firefox 126 ou mais novo).' : 'Este navegador não suporta o tamanho geral da tela (precisa de Chrome, Edge, Opera ou Firefox 126+). Nele o ajuste não aparece, mas vale para quem usa um navegador novo.'), 'mxmod-suave'));
    const sel = {}; for (const [k, rot, vals] of OPCOES) sel[k] = campo(panes[2], rot, lista(`${rot} (padrão)`, vals));
    if (edit?.theme) { const t = edit.theme; if (t.fonte) fonte.value = t.fonte; if (t.fonte_titulo) fonteT.value = t.fonte_titulo; if (t.raio) { raio.value = t.raio; raio.dataset.mexeu = '1'; } if (t.escala) { escala.value = t.escala; escala.dataset.mexeu = '1'; } for (const [k] of OPCOES) if (t[k]) sel[k].value = t[k]; }
    // etapa 4: fichas (estilo de cada ficha e onde o mod vale)
    const fs = {escopo: 'todas', ids: new Set(), abas: new Set(), por: {}};
    if (edit?.theme?.fichas) { const f = limpaFichas(edit.theme.fichas); if (f) { fs.escopo = f.escopo; f.ids.forEach(x => fs.ids.add(x)); f.abas.forEach(x => fs.abas.add(x)); fs.por = f.por; } }
    const lista4 = el('div', '', 'mxf-lista'), conta = el('p', '', 'mxmod-suave'), busca = Object.assign(el('input'), {type: 'search', placeholder: 'Buscar ficha pelo nome...', maxLength: 60});
    const escopoSel = el('select'); for (const [v, t] of [['todas', 'O mod vale em todo o site (e as fichas abaixo podem ter estilo próprio)'], ['marcadas', 'O mod vale só nas fichas e abas que eu marcar (o resto do site fica normal)']]) escopoSel.append(Object.assign(el('option', t), {value: v}));
    escopoSel.value = fs.escopo; escopoSel.addEventListener('change', () => { fs.escopo = escopoSel.value; conta4(); });
    const abasBox = el('div', '', 'mxf-abas');
    for (const [v, nm] of ABAS) { const l = el('label', nm, 'mxf-aba'), c = Object.assign(el('input'), {type: 'checkbox'}); c.checked = fs.abas.has(v); c.addEventListener('change', () => { c.checked ? fs.abas.add(v) : fs.abas.delete(v); conta4(); }); l.prepend(c); abasBox.append(l); }
    const fichasTodas = () => { const seen = new Set(), out = []; try { for (const [aba, arr] of Object.entries(creatures)) for (const c of arr) if (ID_FICHA.test(c.id) && !seen.has(c.id)) { seen.add(c.id); out.push({id: c.id, nome: c.name, aba}); } } catch { /* ainda carregando */ } return out; };
    const conta4 = () => { const n = fs.ids.size, a = fs.abas.size, p = Object.keys(fs.por).length; conta.textContent = `${n} ficha(s) marcada(s), ${a} aba(s) inteira(s), ${p} com estilo próprio.` + (fs.escopo === 'marcadas' && !n && !a ? ' Marque pelo menos uma ficha ou aba, senão o mod não aparece em lugar nenhum.' : ''); };
    function estiloFicha(id, caixa) { // editor de estilo de uma ficha
      caixa.textContent = ''; const por = fs.por[id] = fs.por[id] || {};
      const amostra = el('div', '', 'mxf-amostra'); amostra.append(el('strong', 'Nome da ficha'), el('span', 'Texto de exemplo do card.'));
      const pinta = () => { soltaEl(amostra); const l = limpaFichas({por: {[id]: por}}); if (l?.por[id]) estilizaEl(amostra, null, l.por[id]); conta4(); };
      for (const [k, rot] of [['destaque', 'Destaque'], ['fundo', 'Fundo'], ['texto', 'Texto']]) { const l = el('label', rot), i = Object.assign(el('input'), {type: 'color', value: por[k] || '#e33b42'}); i.addEventListener('input', () => { por[k] = i.value; pinta(); }); l.append(i); caixa.append(l); }
      const fnt = el('select'); fnt.append(Object.assign(el('option', 'Fonte (padrão)'), {value: ''})); for (const x of FONTES) fnt.append(Object.assign(el('option', x), {value: x})); fnt.value = por.fonte || ''; fnt.addEventListener('change', () => { fnt.value ? por.fonte = fnt.value : delete por.fonte; pinta(); });
      const rd = Object.assign(el('input'), {type: 'range', min: 0, max: 24, value: por.raio ?? 8}); rd.addEventListener('input', () => { por.raio = String(rd.value); pinta(); });
      const lf = el('label', 'Fonte'); lf.append(fnt); const lr = el('label', 'Cantos'); lr.append(rd);
      const limpar = Object.assign(el('button', 'Limpar estilo', 'button button-ghost'), {type: 'button'}); limpar.addEventListener('click', () => { delete fs.por[id]; caixa.hidden = true; conta4(); });
      caixa.append(lf, lr, limpar, amostra); pinta();
    }
    let tentativas = 0;
    function desenhaLista() {
      lista4.textContent = ''; const q = busca.value.trim().toLowerCase(), todas = fichasTodas();
      if (!todas.length) { // as fichas ainda carregam: tenta de novo sozinho
        lista4.append(el('p', 'As fichas ainda estão carregando... a lista aparece sozinha.', 'mxmod-suave'));
        if (tentativas++ < 40) setTimeout(() => { if (!panes[3].hidden && lista4.isConnected) desenhaLista(); }, 1500);
        return;
      }
      tentativas = 0;
      for (const f of todas.filter(x => !q || x.nome.toLowerCase().includes(q) || x.id.toLowerCase().includes(q))) {
        const linha = el('div', '', 'mxf-linha'), l = el('label', `${f.nome}  `), c = Object.assign(el('input'), {type: 'checkbox'}); c.checked = fs.ids.has(f.id);
        c.addEventListener('change', () => { c.checked ? fs.ids.add(f.id) : fs.ids.delete(f.id); conta4(); }); l.prepend(c); l.append(el('small', f.id, 'mxmod-suave'));
        const caixa = el('div', '', 'mxf-estilo'); caixa.hidden = true; const b = Object.assign(el('button', fs.por[f.id] ? 'Estilo ✓' : 'Estilo', 'button button-ghost'), {type: 'button'});
        b.addEventListener('click', () => { if (caixa.hidden) { estiloFicha(f.id, caixa); caixa.hidden = false; b.textContent = 'Estilo ✓'; } else caixa.hidden = true; });
        linha.append(l, b, caixa); lista4.append(linha);
      }
    }
    busca.addEventListener('input', desenhaLista);
    panes[3].append(el('p', 'Escolha onde o mod vale e dê um visual próprio a cada ficha (cards do catálogo e ficha aberta). Só vale no modo "Personalizar tudo".', 'mxmod-suave'));
    campo(panes[3], 'Onde o mod vale', escopoSel); panes[3].append(el('h4', 'Abas inteiras'), abasBox, el('h4', 'Fichas'), busca, conta, lista4); conta4();
    // etapa 5: tela inicial
    const txt = max => Object.assign(el('input'), {type: 'text', maxLength: max});
    panes[4].append(el('p', 'Só vale no modo "Personalizar tudo" e aparece na próxima vez que o site abrir. Deixe vazio para ficar como está. Nos textos não use < > & aspas.', 'mxmod-suave'));
    const iTitulo = campo(panes[4], 'Texto pequeno do centro (padrão: ARQUIVO MONARCH)', txt(24)), iBotao = campo(panes[4], 'Texto do botão (padrão: Iniciar arquivo)', txt(20));
    const iCor = Object.assign(el('input'), {type: 'color', value: '#e33b42'}); iCor.dataset.mexeu = ''; iCor.addEventListener('input', () => { iCor.dataset.mexeu = '1'; }); campo(panes[4], 'Cor principal da abertura', iCor);
    const iRitmo = campo(panes[4], 'Velocidade da abertura', lista('Velocidade da abertura (padrão)', [['normal', 'Normal'], ['rapido', 'Rápida']]));
    // etapa 6: música
    panes[5].append(el('p', 'Só vale no modo "Personalizar tudo" e aparece na próxima vez que o site abrir. Quem já tem uma posição guardada continua de onde parou.', 'mxmod-suave'));
    const mLig = campo(panes[5], 'Música ao abrir o site', lista('Música ao abrir (padrão)', [['sim', 'Ligada'], ['nao', 'Desligada']]));
    const mFaixa = campo(panes[5], 'Faixa que começa', lista('Faixa que começa (padrão)', window.mxFaixasBase?.() || []));
    const mModo = campo(panes[5], 'Modo de tocar', lista('Modo de tocar (padrão)', [['lista', 'Lista'], ['uma', 'Repetir uma'], ['aleatorio', 'Aleatório']]));
    const mVol = Object.assign(el('input'), {type: 'range', min: 0, max: 100, value: 70}); mVol.dataset.mexeu = ''; mVol.addEventListener('input', () => { mVol.dataset.mexeu = '1'; }); campo(panes[5], 'Volume inicial', mVol);
    // etapa 7: interface
    panes[6].append(el('p', 'Só vale no modo "Personalizar tudo". Muda botões, bordas, espaços e a barra do topo. Os perfis nunca são mudados por mods.', 'mxmod-suave'));
    const uBotoes = campo(panes[6], 'Formato dos botões', lista('Formato dos botões (padrão)', [['normal', 'Normal'], ['redondos', 'Redondos'], ['quadrados', 'Quadrados']]));
    const uBordas = campo(panes[6], 'Espessura das bordas', lista('Espessura das bordas (padrão)', [['finas', 'Finas'], ['normal', 'Normais'], ['grossas', 'Grossas']]));
    const uEspaco = campo(panes[6], 'Espaço entre as coisas', lista('Espaço entre as coisas (padrão)', [['compacto', 'Compacto'], ['normal', 'Normal'], ['amplo', 'Amplo']]));
    const uBarra = campo(panes[6], 'Barra do topo', lista('Barra do topo (padrão)', [['normal', 'Normal'], ['compacta', 'Compacta']]));
    const UI_CAMPOS = [['ui_botoes', uBotoes], ['ui_bordas', uBordas], ['ui_espaco', uEspaco], ['ui_barra', uBarra]];
    if (edit?.theme) { const t = edit.theme;
      if (t.inicio_titulo) iTitulo.value = t.inicio_titulo; if (t.inicio_botao) iBotao.value = t.inicio_botao; if (t.inicio_cor) { iCor.value = t.inicio_cor; iCor.dataset.mexeu = '1'; } if (t.inicio_ritmo) iRitmo.value = t.inicio_ritmo;
      if (t.musica_ligada) mLig.value = t.musica_ligada; if (t.musica_faixa) mFaixa.value = t.musica_faixa; if (t.musica_modo) mModo.value = t.musica_modo; if (t.musica_volume) { mVol.value = t.musica_volume; mVol.dataset.mexeu = '1'; }
      for (const [k, x] of UI_CAMPOS) if (t[k]) x.value = t[k]; }
    // etapa 8: enviar
    const botoes = el('div', '', 'mxmod-botoes'), test = Object.assign(el('button', 'Testar no site', 'button button-ghost'), {type: 'button'}), enviar = Object.assign(el('button', edit ? 'Salvar alterações' : (equipe() ? 'Publicar' : 'Enviar para análise'), 'button button-primary'), {type: 'submit'}); botoes.append(test, enviar);
    const aviso = el('p', '', 'auth-message'); aviso.setAttribute('role', 'status');
    panes[FIM].append(el('p', 'Confira a prévia ao lado. Se estiver bom, envie. Mod de membro passa pela análise da equipe; ADM e Desenvolvedor publicam direto.', 'mxmod-suave'), botoes, aviso);
    // navegação entre etapas
    const status = el('span', 'STATUS.... OK'), barra = el('i'); let etapa = 0;
    const vai = n => {
      etapa = Math.max(0, Math.min(FIM, n));
      panes.forEach((p, i) => { p.hidden = i !== etapa; }); [...abas.children].forEach((b, i) => { b.setAttribute('aria-selected', String(i === etapa)); });
      topo.querySelector('small').textContent = `MONSTRY X // ETAPA ${etapa + 1} DE ${ETAPAS.length}`; barra.style.width = `${(etapa + 1) * 100 / ETAPAS.length}%`;
      if (etapa === 3) desenhaLista();
      ant.hidden = etapa === 0; prox.hidden = etapa === FIM;
    };
    abas.style.setProperty('--n', ETAPAS.length);
    ETAPAS.forEach((n, i) => { const b = Object.assign(el('button', `ETAPA_${i + 1} · ${n}`), {type: 'button'}); b.setAttribute('role', 'tab'); b.addEventListener('click', () => vai(i)); abas.append(b); });
    const nav = el('div', '', 'mxhud-nav'), ant = Object.assign(el('button', '◀ Voltar', 'button button-ghost'), {type: 'button'}), prox = Object.assign(el('button', 'Avançar ▶', 'button button-primary'), {type: 'button'});
    ant.addEventListener('click', () => vai(etapa - 1)); prox.addEventListener('click', () => vai(etapa + 1)); nav.append(ant, prox);
    // prévia ao vivo (janela central)
    const janela = el('div', '', 'mxhud-janela'), demo = el('div', '', 'mxmod-demo mxhud-demo');
    const mini = el('div', '', 'mxhud-mini'); mini.append(el('b', 'MONSTRY X'), el('span', 'Início'), el('span', 'Catálogo'), el('span', 'Mods'));
    const cartao = el('div', '', 'mxhud-cartao'); cartao.append(el('strong', 'Godzilla'), el('span', 'Titã ancestral da espécie Titanus Gojira.'), Object.assign(el('button', 'Abrir ficha'), {type: 'button'}));
    demo.append(mini, cartao, el('span', 'Texto suave de exemplo para ver a cor e a fonte.')); janela.append(el('small', 'PRÉVIA AO VIVO'), demo);
    const rodape = el('div', '', 'mxhud-rodape'), aneis = el('div', '', 'mxhud-aneis'); aneis.append(anel(1), anel(2), anel(3)); rodape.append(aneis, onda());
    const estado = el('div', '', 'mxhud-estado'), trilho = el('div', '', 'mxhud-trilho'); trilho.append(barra); estado.append(status, trilho); barra.style.width = `${100 / ETAPAS.length}%`;
    const tema = () => {
      const t = {}; for (const [k] of CAMPOS) if (cores[k].dataset.mexeu) t[k] = cores[k].value;
      if (modo.value === 'total') {
        const fi = limpaFichas({escopo: fs.escopo, ids: [...fs.ids], abas: [...fs.abas], por: fs.por});
        if (fi && (fi.escopo === 'marcadas' || fi.ids.length || fi.abas.length || Object.keys(fi.por).length)) t.fichas = fi;
        if (fonte.value) t.fonte = fonte.value; if (fonteT.value) t.fonte_titulo = fonteT.value;
        if (raio.dataset.mexeu) t.raio = String(raio.value); if (escala.dataset.mexeu) t.escala = String(escala.value);
        for (const [k] of OPCOES) if (sel[k].value) t[k] = sel[k].value;
        if (iTitulo.value.trim()) t.inicio_titulo = iTitulo.value.trim(); if (iBotao.value.trim()) t.inicio_botao = iBotao.value.trim();
        if (iCor.dataset.mexeu) t.inicio_cor = iCor.value; if (iRitmo.value) t.inicio_ritmo = iRitmo.value;
        if (mLig.value) t.musica_ligada = mLig.value; if (mFaixa.value) t.musica_faixa = mFaixa.value; if (mModo.value) t.musica_modo = mModo.value; if (mVol.dataset.mexeu) t.musica_volume = String(mVol.value);
        for (const [k, x] of UI_CAMPOS) if (x.value) t[k] = x.value;
      }
      return t;
    };
    const prev = () => { const t = limpa(tema()); for (const [k, , v] of CAMPOS) demo.style.setProperty(v, t[k] || ''); demo.style.fontFamily = t.fonte || ''; demo.style.setProperty('--mx-r', (t.raio ?? 8) + 'px'); cartao.firstChild.style.fontFamily = t.fonte_titulo || ''; demo.style.fontSize = t.escala ? `${13 * t.escala / 100}px` : ''; };
    modo.addEventListener('change', prev); for (const x of [fonte, fonteT, ...Object.values(sel)]) x.addEventListener('change', prev);
    f.append(...panes, nav); cen.append(janela, rodape, estado); corpo.append(abas, el('div', '', 'mxhud-lado')); corpo.lastChild.append(cen, f);
    hud.append(topo, corpo); vai(0);
    test.addEventListener('click', () => ativa({id: 0, name: nome.value || 'Teste', theme: tema()}));
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (nome.value.trim().length < 3) { vai(0); aviso.textContent = ''; status.textContent = 'FALTA O NOME (3 LETRAS)'; nome.focus(); return; }
      if (resumo.value.trim().length < 10) { vai(0); status.textContent = 'RESUMO PRECISA DE 10 LETRAS'; resumo.focus(); return; }
      enviar.disabled = true; status.textContent = 'ENVIANDO....'; aviso.textContent = '';
      try {
        const dados = {p_name: nome.value, p_summary: resumo.value, p_description: desc.value, p_version: versao.value, p_mode: modo.value, p_theme: tema(), p_link: link?.value || null};
        if (edit) await rpc('mx_mod_update', {p_id: edit.id, ...dados, p_kind: tipo?.value || null}); else await rpc('mx_mod_submit', {p_kind: tipo?.value || 'mod', ...dados});
        aviso.textContent = edit ? (equipe() ? 'Atualizado e publicado!' : 'Atualizado! Voltou para a análise da equipe.') : (equipe() ? 'Publicado!' : 'Enviado! A equipe vai analisar.'); status.textContent = 'ENVIADO.... OK'; await carrega();
      } catch (x) { aviso.textContent = msg(x); status.textContent = 'ERRO.... TENTE DE NOVO'; } finally { enviar.disabled = false; }
    });
    if (edit) { const cancela = Object.assign(el('button', 'Cancelar edição', 'button button-ghost'), {type: 'button'}); cancela.addEventListener('click', () => painelEnvio()); botoes.append(cancela); }
    envio.append(hud); prev();
    meus(); if (equipe()) analise();
  }
  async function meus() {
    try {
      const itens = await rpc('mx_mod_mine'); if (!itens?.length) return;
      const caixa = el('div', '', 'mxmod-sec'); caixa.append(el('h4', 'Meus projetos'));
      for (const m of itens) {
        const l = el('div', '', 'mxmod-linha'); l.append(el('span', `${m.name} (v${m.version})`), el('b', ESTADO[m.status] || m.status));
        if (m.note) l.append(el('small', `Equipe: ${m.note}`));
        const ed = Object.assign(el('button', 'Editar', 'button button-ghost'), {type: 'button'}); ed.addEventListener('click', () => { painelEnvio(m); envio.scrollIntoView({behavior: 'smooth', block: 'start'}); }); l.append(ed);
        const d = Object.assign(el('button', 'Apagar', 'button button-ghost'), {type: 'button'}); d.addEventListener('click', async () => { try { await rpc('mx_mod_delete', {p_id: m.id}); carrega(); } catch { /* tenta de novo */ } }); l.append(d); caixa.append(l);
      }
      envio.append(caixa);
    } catch { /* mods.sql ainda não rodado */ }
  }
  async function analise() {
    try {
      const itens = await rpc('mx_mod_pending'); const caixa = el('div', '', 'mxmod-sec'); caixa.append(el('h4', 'Mods para analisar (equipe)'));
      if (!itens.length) caixa.append(el('p', 'Nenhum mod esperando análise.', 'mxmod-suave'));
      for (const m of itens) {
        const l = el('div', '', 'mxmod-linha'); l.append(el('strong', `${m.name} (v${m.version}) — por ${m.creator}`), el('span', m.summary, 'mxmod-suave'));
        if (m.kind === 'mod') l.append(amostras(m.theme));
        const nota = Object.assign(el('input'), {type: 'text', maxLength: 500, placeholder: 'Recado para quem enviou (opcional)'}); const bs = el('div', '', 'mxmod-botoes');
        const teste = Object.assign(el('button', 'Testar', 'button button-ghost'), {type: 'button'}); teste.addEventListener('click', () => ativa({id: 0, name: m.name, theme: m.theme})); bs.append(teste);
        for (const [rot, st] of [['Aprovar', 'aprovado'], ['Pedir ajustes', 'ajustes'], ['Rejeitar', 'rejeitado']]) {
          const b = Object.assign(el('button', rot, st === 'aprovado' ? 'button button-primary' : 'button button-ghost'), {type: 'button'});
          b.addEventListener('click', async () => { b.disabled = true; try { await rpc('mx_mod_review', {p_id: m.id, p_status: st, p_note: nota.value}); await carrega(); } catch (x) { b.disabled = false; nota.value = ''; nota.placeholder = msg(x); } }); bs.append(b);
        }
        l.append(nota, bs); caixa.append(l);
      }
      envio.append(caixa);
    } catch { /* mods.sql ainda não rodado */ }
  }

  function monta() {
    const antigo = secao.querySelector('.download-notice'), lista0 = secao.querySelector('.mod-list');
    const cab = secao.querySelector('.section-heading > p'); if (cab) cab.textContent = 'Os mods são só temas: cores, fonte e cantos. Eles só funcionam no aplicativo MONSTRY X, onde você aplica com um toque. Nenhum mod tem código.';
    raiz = el('div', '', 'mxmod'); const abas = el('div', '', 'mxmod-abas');
    for (const [v, t] of [['mod', 'Mods'], ['ferramenta', 'Ferramentas para criar mods']]) {
      const b = Object.assign(el('button', t, 'chip'), {type: 'button'}); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(v === aba)); b.addEventListener('click', () => { aba = v; for (const x of abas.children) x.setAttribute('aria-selected', String(x === b)); desenha(); }); abas.append(b);
    }
    ativo = el('div', '', 'download-notice mxmod-ativo'); ativo.hidden = true; envio = el('div', '', 'mxmod-envio');
    const imp = Object.assign(el('input'), {type: 'file', accept: '.mxmod,application/json'}); imp.hidden = true; const impB = Object.assign(el('button', 'Usar mod baixado', 'chip'), {type: 'button'}); const impMsg = el('span', '', 'mxmod-suave');
    impB.addEventListener('click', () => imp.click());
    imp.addEventListener('change', async () => { // o arquivo é só um tema: passa pelo mesmo filtro de segurança
      const f = imp.files?.[0]; imp.value = ''; if (!f) return;
      try { if (f.size > 20000) throw new Error('grande'); const d = JSON.parse(await f.text()); const t = limpa(d?.tema); if (d?.mxmod !== 1 || !Object.keys(t).length) throw new Error('vazio'); ativa({id: 0, name: String(d.nome || 'Mod').slice(0, 60), theme: t}); impMsg.textContent = 'Mod aplicado!'; }
      catch { impMsg.textContent = 'Esse arquivo não é um mod válido.'; }
    });
    if (noApp() && !window.mxApp?.listarMods) abas.append(impB, imp, impMsg);
    raiz.append(abas, ativo, el('div', '', 'mxmod-lista'), envio);
    if (antigo) antigo.replaceWith(raiz); else secao.append(raiz); lista0?.remove(); barra();
  }
  function aviso(t) { const {caixa, fecha} = janela('MONSTRY X'); caixa.append(el('p', t)); const b = el('button', 'Ok', 'button button-primary'); b.type = 'button'; b.addEventListener('click', fecha); caixa.append(b); }
  // No aplicativo: abrir um arquivo .mxmod (dois cliques) pergunta se quer ativar. Nada roda: é só um tema, e passa pelo mesmo filtro.
  function modDeTexto(texto) { try { if (texto.length > 20000) return null; const d = JSON.parse(texto); const t = limpa(d?.tema); if (d?.mxmod !== 1 || !Object.keys(t).length) return null; return {id: 0, name: String(d.nome || 'Mod').slice(0, 60), theme: t}; } catch { return null; } }
  function perguntaAtivar(mod) {
    document.querySelectorAll('.mxmod-fundo').forEach(n => n.remove());
    const {caixa, fecha} = janela('Ativar este mod?');
    const nm = el('p', mod.name, 'no-i18n'); nm.style.fontWeight = '700'; caixa.append(el('p', 'Você abriu um mod. Ele só muda cores, fonte e cantos do MONSTRY X, não tem código. Quer ativar agora?'), nm);
    const linha = el('div', '', 'mxmod-botoes'), sim = el('button', 'Ativar', 'button button-primary'), nao = el('button', 'Agora não', 'button button-ghost'); sim.type = nao.type = 'button';
    sim.addEventListener('click', () => { ativa(mod); fecha(); }); nao.addEventListener('click', fecha); linha.append(sim, nao); caixa.append(linha);
  }
  if (window.mxApp?.aoModArquivo) window.mxApp.aoModArquivo(t => { const m = modDeTexto(t); if (m) perguntaAtivar(m); else aviso('Esse arquivo não é um mod válido.'); });
  // No aplicativo: lista os mods guardados na pasta, só para ativar ou desligar.
  async function listaPasta() {
    if (!window.mxApp?.listarMods) return;
    const itens = (await window.mxApp.listarMods().catch(() => [])).map(i => modDeTexto(i.texto)).filter(Boolean);
    const caixa = el('div', '', 'mxmod-pasta'); caixa.append(el('h4', 'Mods guardados neste computador'));
    if (!itens.length) caixa.append(el('p', 'Nenhum mod guardado ainda. Baixe um mod e ele aparece aqui.', 'mxmod-suave'));
    for (const m of itens) { const l = el('div', '', 'mxmod-botoes'); const b = el('button', '', 'chip'); b.type = 'button'; b.append(el('span', 'Usar'), document.createTextNode(' '), el('span', m.name, 'no-i18n')); b.addEventListener('click', () => ativa(m)); l.append(b); caixa.append(l); }
    const ab = el('button', 'Abrir a pasta dos mods', 'chip'); ab.type = 'button'; ab.addEventListener('click', () => window.mxApp.abrirPastaMods()); caixa.append(ab);
    if (!raiz || !ativo) return; raiz.querySelector('.mxmod-pasta')?.remove(); ativo.after(caixa);
  }
  monta(); carrega(); listaPasta();
  window.mxApp?.aoModsMudou?.(() => listaPasta());
  document.addEventListener('mx:profile', e => { ({client, profile} = e.detail); carrega(); });
})();
