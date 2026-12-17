// MONSTRY X — mover fichas fixas entre abas (só Desenvolvedor e ADMs). Nada é apagado: dá para voltar ao lugar de origem.
(() => {
  const url = window.MONSTRY_SUPABASE_URL, key = window.MONSTRY_SUPABASE_ANON_KEY;
  const el = (tag, text, className) => { const n = document.createElement(tag); if (text) n.textContent = text; if (className) n.className = className; return n; };
  const ABAS = [['official', 'Kaijus oficiais'], ['unofficial', 'Não oficiais'], ['community', 'Comunidade'], ['absolutos', 'Absolutos'], ['armas', 'Arma dos Humanos'], ['circulo', 'Kaijus de Círculo de Fogo'], ['gamera', 'Gamera Universo'], ['monarch', 'Equipamentos da Monarch'], ['monsterverse', 'MonsterVerse'], ['hq', 'Quadrinhos de Godzilla']];
  let client = null, profile = null, movidos = new Map(), guardados = new Map(), aberto = null, ordens = new Map();
  const equipe = () => ['ADM', 'Desenvolvedor'].includes(profile?.role);
  const fixa = id => /^(MX|NO)-\d+$/.test(id || '');

  // Coloca cada ficha movida só na aba escolhida. Pode rodar de novo sem problema.
  function aplica() {
    for (const [id, tab] of movidos) {
      let item = guardados.get(id);
      if (!item) item = Object.values(creatures).flat().find(c => c.id === id && !c.rowId);
      if (!item || !creatures[tab]) continue;
      guardados.set(id, item);
      for (const lista of Object.values(creatures)) for (let i = lista.length - 1; i >= 0; i -= 1) if (lista[i].id === id) lista.splice(i, 1);
      item.sai = [];
      creatures[tab].push(item);
    }
    for (const [tab, ids] of ordens) {
      const lista = creatures[tab]; if (!lista) continue;
      const rank = new Map(ids.map((id, i) => [id, i]));
      const ordenada = lista.map((item, i) => [item, i]).sort((a, b) => (rank.has(a[0].id) ? rank.get(a[0].id) : 1e6) - (rank.has(b[0].id) ? rank.get(b[0].id) : 1e6) || a[1] - b[1]).map(x => x[0]);
      lista.splice(0, lista.length, ...ordenada);
    }
  }
  window.mxAplicaMovidos = aplica;
  window.mxRecarregaOrdem = () => carrega();

  async function carregaOrdem() {
    try {
      const r = await fetch(`${url}/rest/v1/mx_ordem?select=tab,ids`, {headers: {apikey: key}});
      if (r.ok) ordens = new Map((await r.json()).map(o => [o.tab, o.ids || []]));
    } catch { /* ordem natural */ }
  }

  async function carrega() {
    if (!url || !key || String(url).includes('COLE_AQUI')) return;
    try {
      const r = await fetch(`${url}/rest/v1/mx_moved?select=creature_id,tab`, {headers: {apikey: key}});
      if (!r.ok) { await carregaOrdem(); aplica(); renderCatalog(); desenha(); return; } // mover_fichas.sql ainda não foi executado
      movidos = new Map((await r.json()).map(m => [m.creature_id, m.tab]));
      await carregaOrdem();
      aplica(); renderCatalog(); desenha();
    } catch { /* sem conexão: tudo fica no lugar de origem */ }
  }

  function desenhaPosicao() {
    document.getElementById('mxPosicao')?.remove();
    if (!equipe() || !aberto) return;
    const tab = currentCatalog;
    const lista = (creatures[tab] || []).filter(i => !i.sai?.includes(tab));
    const atual = lista.findIndex(i => i.id === aberto);
    if (atual < 0) return;
    const box = el('section', '', 'detail-section'); box.id = 'mxPosicao';
    box.append(el('h3', 'Posição na aba'));
    const campo = el('input'); campo.type = 'number'; campo.min = 1; campo.max = lista.length; campo.value = atual + 1; campo.setAttribute('aria-label', 'Posição');
    const salva = el('button', 'Salvar posição', 'chip'); salva.type = 'button';
    const msg = el('p', `Posição ${atual + 1} de ${lista.length}. Escolha de 1 a ${lista.length}.`, 'auth-message');
    salva.addEventListener('click', async () => {
      const nova = Math.min(lista.length, Math.max(1, parseInt(campo.value, 10) || 1));
      const ids = lista.map(i => i.id).filter(id => id !== aberto); ids.splice(nova - 1, 0, aberto);
      salva.disabled = true;
      const {error} = await client.rpc('mx_salvar_ordem', {p_tab: tab, p_ids: ids});
      salva.disabled = false;
      if (error) { msg.textContent = error.message?.startsWith('MX: ') ? error.message.slice(4) : 'Não deu certo. Rode o ordem_fichas.sql no Supabase.'; return; }
      ordens.set(tab, ids); aplica(); renderCatalog(); msg.textContent = 'Posição salva!'; campo.value = nova;
    });
    box.append(campo, salva, msg);
    document.getElementById('detailExtra')?.append(box);
  }

  function desenha() {
    desenhaPosicao();
    document.getElementById('mxMover')?.remove();
    if (!equipe() || !fixa(aberto)) return;
    const box = el('section', '', 'detail-section'); box.id = 'mxMover';
    box.append(el('h3', 'Mover para outra aba'));
    const select = el('select'); select.setAttribute('aria-label', 'Escolha a aba');
    const atual = Object.entries(creatures).find(([, lista]) => lista.some(c => c.id === aberto))?.[0];
    for (const [valor, nome] of ABAS) { if (valor === atual) continue; select.append(new Option(nome, valor)); }
    const move = el('button', 'Mover', 'chip'); move.type = 'button';
    const msg = el('p', 'A ficha sai da aba atual e vai para a que você escolher. Nada é apagado.', 'auth-message');
    const roda = async tab => {
      move.disabled = true;
      const {error} = await client.rpc('mx_mover_ficha', {p_creature: aberto, p_tab: tab});
      if (error) { msg.textContent = error.message?.startsWith('MX: ') ? error.message.slice(4) : 'Não deu certo. Rode o mover_fichas.sql no Supabase.'; move.disabled = false; return; }
      document.querySelector('.detail-close')?.click();
      await carrega();
      if (tab) document.querySelector(`[data-catalog="${tab}"]`)?.click();
    };
    move.addEventListener('click', () => roda(select.value));
    box.append(select, move, msg);
    if (movidos.has(aberto)) {
      const volta = el('button', 'Voltar ao lugar original', 'chip'); volta.type = 'button';
      volta.addEventListener('click', async () => { await roda(null); location.reload(); });
      box.append(volta);
    }
    document.getElementById('detailExtra')?.append(box);
  }

  document.addEventListener('mx:profile', event => { ({client} = event.detail); profile = event.detail.profile; desenha(); });
  document.getElementById('catalogGrid')?.addEventListener('click', event => {
    const b = event.target.closest('[data-creature]'); if (b) { aberto = b.dataset.creature; setTimeout(desenha, 120); }
  });
  carrega();
})();
