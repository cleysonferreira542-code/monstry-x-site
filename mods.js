// MONSTRY X — Biblioteca de Mods (parte 2, etapa 1).
// Um mod é só um tema (cores, fonte e cantos). Não existe código de mod: nada de ninguém roda no seu navegador.
(() => {
  const secao = document.getElementById('mods-site');
  if (!secao) return;
  const url = window.MONSTRY_SUPABASE_URL, key = window.MONSTRY_SUPABASE_ANON_KEY;
  const el = (tag, text, className) => { const n = document.createElement(tag); if (text !== undefined && text !== null && text !== '') n.textContent = text; if (className) n.className = className; return n; };
  const COR = /^#[0-9a-fA-F]{6}$/;
  const CAMPOS = [['fundo', 'Fundo', '--bg'], ['painel', 'Painéis', '--panel'], ['painel2', 'Painéis 2', '--panel2'], ['linha', 'Linhas', '--line'], ['texto', 'Texto', '--text'], ['suave', 'Texto suave', '--muted'], ['destaque', 'Destaque', '--red']];
  const FONTES = ['Inter', 'Barlow Condensed', 'Arial', 'Georgia', 'Trebuchet MS', 'Courier New'];
  const ESTADO = {pendente: 'EM ANÁLISE', aprovado: 'APROVADO', rejeitado: 'REJEITADO', ajustes: 'PEDIU AJUSTES'};
  let client = null, profile = null, lista = null, aba = 'mod', erro = '';
  const equipe = () => ['ADM', 'Desenvolvedor'].includes(profile?.role);
  const guarda = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* sem armazenamento */ } };
  const le = k => { try { return localStorage.getItem(k); } catch { return null; } };

  // ---------- aplicar tema no site (só neste navegador; dá para voltar ao normal) ----------
  const escurece = hex => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.68).toString(16).padStart(2, '0')).join('');
  function limpa(tema) {
    const out = {}; if (!tema || typeof tema !== 'object') return out;
    for (const [k] of CAMPOS) if (COR.test(tema[k] || '')) out[k] = tema[k];
    if (FONTES.includes(tema.fonte)) out.fonte = tema.fonte;
    if (/^\d{1,2}$/.test(String(tema.raio ?? '')) && +tema.raio <= 24) out.raio = String(tema.raio);
    return out;
  }
  function tira() {
    const raiz = document.documentElement;
    for (const [, , v] of CAMPOS) raiz.style.removeProperty(v);
    raiz.style.removeProperty('--red2'); raiz.style.removeProperty('--mx-fonte'); raiz.style.removeProperty('--mx-raio');
    document.body.classList.remove('mx-mod-fonte', 'mx-mod-raio');
  }
  function aplica(tema) {
    tira(); const t = limpa(tema), raiz = document.documentElement;
    for (const [k, , v] of CAMPOS) if (t[k]) raiz.style.setProperty(v, t[k]);
    if (t.destaque) raiz.style.setProperty('--red2', escurece(t.destaque));
    if (t.fonte) { raiz.style.setProperty('--mx-fonte', `'${t.fonte}'`); document.body.classList.add('mx-mod-fonte'); }
    if (t.raio) { raiz.style.setProperty('--mx-raio', `${t.raio}px`); document.body.classList.add('mx-mod-raio'); }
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
  function baixa(mod) {
    const arq = {mxmod: 1, id: mod.id, nome: mod.name, criador: mod.creator, versao: mod.version, modo: mod.mode, tema: limpa(mod.theme)};
    const blob = new Blob([JSON.stringify(arq, null, 2)], {type: 'application/json'});
    const a = el('a'); a.href = URL.createObjectURL(blob); a.download = (mod.name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'mod') + '.mxmod';
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    (client ? client.rpc('mx_mod_download', {p_id: mod.id}) : fetch(`${url}/rest/v1/rpc/mx_mod_download`, {method: 'POST', headers: {apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json'}, body: JSON.stringify({p_id: mod.id})})).then(() => carrega()).catch(() => {});
  }
  function avisoApp(mod) {
    const {caixa, fecha} = janela('Antes de baixar');
    caixa.append(el('p', 'Para usar este mod você precisa ter o aplicativo MONSTRY X instalado, na versão certa (1.0 ou mais nova). O mod só funciona dentro do aplicativo.'),
      el('p', 'O aplicativo ainda está em desenvolvimento. Se quiser, já pode guardar o arquivo do mod para quando ele sair, ou testar o visual direto aqui no site.', 'mxmod-suave'));
    const linha = el('div', '', 'mxmod-botoes'), ok = el('button', 'Baixar mesmo assim', 'button button-primary'), teste = el('button', 'Só testar no site', 'button button-ghost'), nao = el('button', 'Cancelar', 'button button-ghost');
    for (const b of [ok, teste, nao]) b.type = 'button';
    const tudo = () => document.querySelectorAll('.mxmod-fundo').forEach(n => n.remove());
    ok.addEventListener('click', () => { baixa(mod); tudo(); }); teste.addEventListener('click', () => { ativa(mod); tudo(); }); nao.addEventListener('click', fecha);
    linha.append(ok, teste, nao); caixa.append(linha);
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
      const b = el('button', 'Baixar mod', 'button button-primary'), t = el('button', 'Testar no site', 'button button-ghost'); b.type = t.type = 'button';
      b.addEventListener('click', () => avisoApp(mod)); t.addEventListener('click', () => { ativa(mod); document.querySelectorAll('.mxmod-fundo').forEach(n => n.remove()); }); linha.append(b, t);
    } else if (mod.link && /^https:\/\//.test(mod.link)) {
      const a = el('a', 'Abrir ferramenta', 'button button-primary'); a.href = mod.link; a.target = '_blank'; a.rel = 'noopener noreferrer'; linha.append(a);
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
    painelEnvio();
  }

  // ---------- criar e enviar mod, meus envios e análise ----------
  let envio = null;
  function painelEnvio() {
    envio.textContent = '';
    if (!profile) { envio.append(el('p', 'Entre na sua conta para criar e enviar seus mods.', 'mxmod-suave')); return; }
    const det = el('details', '', 'mxmod-form'); det.append(el('summary', 'Criar e enviar um mod'));
    const f = el('form', '', 'account-form'), campo = (rot, no) => { const l = el('label', rot); l.append(no); f.append(l); return no; };
    const nome = campo('Nome do mod', Object.assign(el('input'), {type: 'text', required: true, minLength: 3, maxLength: 60}));
    const resumo = campo('Resumo (uma frase)', Object.assign(el('input'), {type: 'text', required: true, minLength: 10, maxLength: 160}));
    const desc = campo('Descrição (opcional)', Object.assign(el('textarea'), {rows: 3, maxLength: 2000}));
    const versao = campo('Versão', Object.assign(el('input'), {type: 'text', value: '1.0', maxLength: 11}));
    const modo = el('select'); for (const [v, t] of [['visual', 'Só visual (muda só as cores)'], ['total', 'Personalizar tudo (cores, fonte e cantos)']]) modo.append(Object.assign(el('option', t), {value: v})); campo('Modo', modo);
    let tipo = null, link = null;
    if (equipe()) {
      tipo = el('select'); for (const [v, t] of [['mod', 'Mod'], ['ferramenta', 'Ferramenta para criar mods']]) tipo.append(Object.assign(el('option', t), {value: v})); campo('Tipo (equipe)', tipo);
      link = campo('Link da ferramenta (https, só para ferramenta)', Object.assign(el('input'), {type: 'url', maxLength: 500, placeholder: 'https://'}));
    }
    const cores = {}, grade = el('div', '', 'mxmod-grade'), css = getComputedStyle(document.documentElement);
    for (const [k, rot, v] of CAMPOS) {
      const l = el('label', rot), i = el('input'); i.type = 'color'; const atual = css.getPropertyValue(v).trim(); i.value = COR.test(atual) ? atual : '#000000'; i.dataset.mexeu = ''; i.addEventListener('input', () => { i.dataset.mexeu = '1'; prev(); }); cores[k] = i; l.append(i); grade.append(l);
    }
    const fonte = el('select'); fonte.append(Object.assign(el('option', 'Fonte do site (padrão)'), {value: ''})); for (const x of FONTES) fonte.append(Object.assign(el('option', x), {value: x}));
    const raio = Object.assign(el('input'), {type: 'range', min: 0, max: 24, value: 8}); raio.dataset.mexeu = ''; raio.addEventListener('input', () => { raio.dataset.mexeu = '1'; prev(); });
    const lf = el('label', 'Fonte'); lf.append(fonte); const lr = el('label', 'Arredondamento dos cantos'); lr.append(raio);
    f.append(el('p', 'Cores do tema (só as que você mexer entram no mod):', 'mxmod-suave'), grade, lf, lr);
    const demo = el('div', '', 'mxmod-demo'); demo.append(el('strong', 'Prévia'), el('span', 'Assim ficam painéis, texto e destaque.'), Object.assign(el('button', 'Botão de destaque'), {type: 'button'})); f.append(demo);
    const tema = () => { const t = {}; for (const [k] of CAMPOS) if (cores[k].dataset.mexeu) t[k] = cores[k].value; if (modo.value === 'total') { if (fonte.value) t.fonte = fonte.value; if (raio.dataset.mexeu) t.raio = String(raio.value); } return t; };
    const prev = () => { const t = limpa(tema()); for (const [k, , v] of CAMPOS) demo.style.setProperty(v, t[k] || ''); demo.style.fontFamily = t.fonte || ''; demo.style.setProperty('--mx-r', (t.raio ?? 8) + 'px'); };
    modo.addEventListener('change', prev); fonte.addEventListener('change', prev);
    const botoes = el('div', '', 'mxmod-botoes'), test = Object.assign(el('button', 'Testar no site', 'button button-ghost'), {type: 'button'}), enviar = Object.assign(el('button', 'Enviar para análise', 'button button-primary'), {type: 'submit'}); botoes.append(test, enviar); f.append(botoes);
    const aviso = el('p', '', 'auth-message'); aviso.setAttribute('role', 'status'); f.append(aviso);
    test.addEventListener('click', () => ativa({id: 0, name: nome.value || 'Teste', theme: tema()}));
    f.addEventListener('submit', async e => {
      e.preventDefault(); enviar.disabled = true; aviso.textContent = 'Enviando...';
      try {
        await rpc('mx_mod_submit', {p_kind: tipo?.value || 'mod', p_name: nome.value, p_summary: resumo.value, p_description: desc.value, p_version: versao.value, p_mode: modo.value, p_theme: tema(), p_link: link?.value || null});
        aviso.textContent = profile.role === 'Desenvolvedor' ? 'Publicado!' : 'Enviado! A equipe vai analisar.'; f.reset(); await carrega();
      } catch (x) { aviso.textContent = msg(x); } finally { enviar.disabled = false; }
    });
    det.append(f); envio.append(det); prev();
    meus(); if (equipe()) analise();
  }
  async function meus() {
    try {
      const itens = await rpc('mx_mod_mine'); if (!itens?.length) return;
      const caixa = el('div', '', 'mxmod-sec'); caixa.append(el('h4', 'Seus envios'));
      for (const m of itens) {
        const l = el('div', '', 'mxmod-linha'); l.append(el('span', `${m.name} (v${m.version})`), el('b', ESTADO[m.status] || m.status));
        if (m.note) l.append(el('small', `Equipe: ${m.note}`));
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
    const cab = secao.querySelector('.section-heading > p'); if (cab) cab.textContent = 'Os mods são só temas: cores, fonte e cantos. Eles são baixados aqui no site e rodam no aplicativo MONSTRY X. Nenhum mod tem código.';
    raiz = el('div', '', 'mxmod'); const abas = el('div', '', 'mxmod-abas');
    for (const [v, t] of [['mod', 'Mods'], ['ferramenta', 'Ferramentas para criar mods']]) {
      const b = Object.assign(el('button', t, 'chip'), {type: 'button'}); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(v === aba)); b.addEventListener('click', () => { aba = v; for (const x of abas.children) x.setAttribute('aria-selected', String(x === b)); desenha(); }); abas.append(b);
    }
    ativo = el('div', '', 'download-notice mxmod-ativo'); ativo.hidden = true; envio = el('div', '', 'mxmod-envio');
    raiz.append(abas, ativo, el('div', '', 'mxmod-lista'), envio);
    if (antigo) antigo.replaceWith(raiz); else secao.append(raiz); lista0?.remove(); barra();
  }
  monta(); carrega();
  document.addEventListener('mx:profile', e => { ({client, profile} = e.detail); carrega(); });
})();
