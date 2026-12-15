// MONSTRY X — ADM e Desenvolvedor editam as fichas oficiais. A ficha original do site fica guardada e dá para voltar a ela.
(() => {
  const el = (tag, text, className) => { const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node; };
  const TIPOS = ['Terrestre', 'Voador', 'Marinho', 'Misto', 'Cósmico', 'Nanotecnológico', 'Mecha'];
  // key, rótulo, tipo de campo, limite
  const PODERES = ["Radiação atômica", "Fogo e calor", "Gelo e frio", "Eletricidade", "Poder mental", "Gravidade", "Veneno e ácido", "Som e vibração", "Sombra e escuridão", "Energia cósmica", "Natureza e plantas", "Água", "Terra e rocha", "Vento e tempestade", "Tecnologia e máquinas", "Regeneração", "Força bruta", "Outro"];
  const CAMPOS = [
    ['name', 'Nome', 'text', 160], ['year', 'Ano de lançamento (só ADM e Desenvolvedor)', 'text', 40], ['type', 'Tipo', 'select', 0], ['power', 'Tipo de poder', 'poder', 0], ['powerHow', 'Como o poder funciona', 'area', 1500], ['description', 'Descrição (texto principal)', 'area', 6000],
    ['height', 'Altura (ex.: 120 m, 1,5 km)', 'text', 160], ['weight', 'Peso (ex.: 85000 t, 1,5 ton, 300 kg)', 'text', 160], ['debut', 'Primeira aparição', 'text', 160],
    ['anatomy', 'Anatomia e características físicas', 'area', 6000], ['ecology', 'Biologia, habitat e ecologia', 'area', 6000],
    ['capabilities', 'Capacidades e habilidades em detalhe', 'area', 6000], ['behavior', 'Comportamento e ecologia', 'area', 6000],
    ['abilities', 'Habilidades registradas (uma por linha)', 'lines', 240], ['status', 'Situação conhecida', 'text', 400],
  ];
  let client = null, staff = false, ocupado = false;
  const edits = new Map(), originais = new Map();
  const achar = id => typeof creatures === 'object' ? Object.values(creatures).flat().find(c => c.id === id) : null;
  const pode = id => /^(MX|NO)-\d+$/.test(id || '');

  // Lê e grava cada campo no lugar onde o site o guarda.
  const LER = {
    name: i => i.name, year: i => i.year, power: i => i.poder, powerHow: i => i.poderComo, type: i => i.type, description: (i, id) => dossier[id]?.profile ?? i.overview ?? i.description,
    height: (i, id) => dossier[id]?.height, weight: (i, id) => dossier[id]?.weight, debut: (i, id) => dossier[id]?.debut,
    anatomy: (i, id) => encyclopedia[id]?.anatomy, ecology: (i, id) => encyclopedia[id]?.ecology, capabilities: (i, id) => encyclopedia[id]?.capabilities,
    behavior: (i, id) => dossier[id]?.behavior, abilities: i => i.abilities, status: i => i.status,
  };
  const GRAVAR = {
    name: (i, id, v) => { i.name = v; }, type: (i, id, v) => { i.type = v; },
    year: (i, id, v) => {
      const velho = String(i.year ?? ''), novo = v.match(/\d{3,4}/)?.[0]; i.year = v;
      const d = dossier[id]; if (d?.debut && velho && novo && d.debut.includes(velho)) d.debut = d.debut.replace(velho, novo);
    },
    power: (i, id, v) => { if (v) i.poder = v; else delete i.poder; }, powerHow: (i, id, v) => { if (v) i.poderComo = v; else delete i.poderComo; },
    description: (i, id, v) => { (dossier[id] = dossier[id] || {}).profile = v; i.description = v; i.overview = v; },
    height: (i, id, v) => {
      const p = window.mxAltura ? window.mxAltura(v) : {texto: v}; (dossier[id] = dossier[id] || {}).height = p.texto;
      if (p.metros) ((window.mxScale ||= {})[id] = window.mxScale[id] || {}).altura = p.metros;
    }, weight: (i, id, v) => {
      const p = window.mxPeso ? window.mxPeso(v) : {texto: v}; (dossier[id] = dossier[id] || {}).weight = p.texto;
      if (p.toneladas) ((window.mxScale ||= {})[id] = window.mxScale[id] || {}).peso = p.toneladas;
    },
    debut: (i, id, v) => { (dossier[id] = dossier[id] || {}).debut = v; },
    anatomy: (i, id, v) => { (encyclopedia[id] = encyclopedia[id] || {}).anatomy = v; }, ecology: (i, id, v) => { (encyclopedia[id] = encyclopedia[id] || {}).ecology = v; },
    capabilities: (i, id, v) => { (encyclopedia[id] = encyclopedia[id] || {}).capabilities = v; },
    behavior: (i, id, v) => { (dossier[id] = dossier[id] || {}).behavior = v; }, abilities: (i, id, v) => { i.abilities = v; }, status: (i, id, v) => { i.status = v; },
  };
  function aplica(id, data) {
    const item = achar(id); if (!item) return;
    if (!originais.has(id)) originais.set(id, structuredClone({d: dossier[id], e: encyclopedia[id], i: {name: item.name, year: item.year, poder: item.poder, poderComo: item.poderComo, type: item.type, description: item.description, overview: item.overview, abilities: item.abilities, status: item.status}}));
    const raw = structuredClone(originais.get(id)); // sempre parte da ficha original
    if (raw.d === undefined) delete dossier[id]; else dossier[id] = raw.d;
    if (raw.e === undefined) delete encyclopedia[id]; else encyclopedia[id] = raw.e;
    for (const key of Object.keys(raw.i)) { if (raw.i[key] === undefined) delete item[key]; else item[key] = raw.i[key]; }
    for (const [key] of CAMPOS) if (key in (data || {})) GRAVAR[key](item, id, data[key]);
  }
  const atual = (item, key) => LER[key](item, item.id);
  const refaz = () => { try { renderCatalog(); } catch { /* catálogo ainda não carregou */ } };

  async function carregar() {
    if (!client) return;
    const {data, error} = await client.rpc('mx_ficha_list');
    if (error) return; // fichas.sql ainda não rodado: o site segue com as fichas originais
    for (const id of new Set([...edits.keys(), ...(data || []).map(r => r.creature_id)])) aplica(id, null);
    edits.clear(); for (const row of data || []) { edits.set(row.creature_id, row.data); aplica(row.creature_id, row.data); }
    refaz(); reabre();
  }
  // Se a ficha está aberta, mostra o texto novo.
  function reabre() {
    const id = document.getElementById('detailRecord')?.textContent.match(/REGISTRO\s+(\S+)/)?.[1];
    if (document.querySelector('#detailExtra form, #detailExtra textarea')) return; // não apaga o que alguém está editando
    if (id && !document.getElementById('detailModal').hidden && achar(id)) openCreature(id);
  }

  // ---------- Formulário ----------
  const overlay = el('div', '', 'pub-overlay'); overlay.id = 'fichaEdit'; overlay.hidden = true;
  const card = el('section', '', 'ficha-card ficha-edit'); card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-label', 'Editar ficha');
  overlay.append(card); document.body.append(overlay);
  const fecha = () => { overlay.hidden = true; card.replaceChildren(); };
  overlay.addEventListener('click', event => { if (event.target === overlay) fecha(); });
  window.addEventListener('keydown', event => { if (event.key === 'Escape' && !overlay.hidden) { event.stopPropagation(); fecha(); } }, true);
  const erro = e => /^MX:/.test(e?.message || '') ? e.message.slice(4).trim() : /mx_ficha|schema cache/i.test(e?.message || '') ? 'Falta rodar o fichas.sql no Supabase.' : 'Não deu certo. Tente de novo.';

  function abrir(id) {
    const item = achar(id); if (!item) return;
    const form = el('form', '', 'account-form'); const msg = el('p', '', 'auth-message'); msg.id = 'fichaMsg'; msg.setAttribute('role', 'status');
    const campos = new Map();
    form.append(el('span', `EDITAR FICHA ${id}`, 'profile-label'), el('h3', item.name));
    form.append(el('p', 'Só o que você mudar fica salvo. A ficha original continua guardada e dá para voltar a ela.', 'flag-hint'));
    for (const [key, rotulo, tipo, max] of CAMPOS) {
      const label = el('label'); label.append(rotulo);
      let input;
      if (tipo === 'select') { input = el('select'); for (const t of TIPOS) input.append(new Option(t, t)); }
      else if (tipo === 'poder') { input = el('select'); input.append(new Option('Nenhum / não informado', '')); for (const t of PODERES) input.append(new Option(t, t)); }
      else if (tipo === 'text') { input = el('input'); input.type = 'text'; input.maxLength = max; if (key === 'weight') input.placeholder = 'ex.: 85000 t · 1,5 ton · 300 kg'; if (key === 'year') input.placeholder = 'ex.: 1980'; if (key === 'height') input.placeholder = 'ex.: 120 m · 1,5 km · 30 cm'; }
      else { input = el('textarea'); input.rows = tipo === 'lines' ? 5 : 6; }
      const valor = atual(item, key);
      input.value = Array.isArray(valor) ? valor.join('\n') : (valor ?? (key === 'abilities' ? (item.traits || []).join('\n') : ''));
      input.id = `ficha_${key}`; campos.set(key, {input, tipo, inicial: input.value}); label.append(input); form.append(label);
    }
    const salvar = el('button', 'Salvar ficha', 'button button-primary'); salvar.type = 'submit';
    const cancelar = el('button', 'Cancelar', 'button button-ghost'); cancelar.type = 'button'; cancelar.addEventListener('click', fecha);
    const acoes = [salvar, cancelar];
    if (edits.has(id)) {
      const volta = el('button', '↩ Voltar para a ficha original', 'button button-ghost'); volta.type = 'button'; volta.id = 'fichaReset';
      volta.addEventListener('click', async () => {
        if (ocupado || !confirm('Voltar esta ficha para o texto original do site? As suas edições serão apagadas.')) return;
        ocupado = true; msg.textContent = 'Voltando…';
        try { const {error} = await client.rpc('mx_ficha_reset', {p_creature: id}); if (error) throw error; edits.delete(id); aplica(id, null); refaz(); fecha(); openCreature(id); }
        catch (e) { msg.textContent = erro(e); } finally { ocupado = false; }
      });
      acoes.push(volta);
    }
    form.append(...acoes, msg);
    form.addEventListener('submit', async event => {
      event.preventDefault(); if (ocupado) return;
      const data = {...(edits.get(id) || {})};
      for (const [key, {input, tipo, inicial}] of campos) {
        if (input.value === inicial) continue;
        data[key] = tipo === 'lines' ? input.value.split('\n').map(l => l.trim()).filter(Boolean) : input.value.trim();
      }
      if (data.name !== undefined && !data.name) return void (msg.textContent = 'O nome não pode ficar vazio.');
      ocupado = true; msg.textContent = 'Salvando…';
      try {
        const {error} = await client.rpc('mx_ficha_set', {p_creature: id, p_data: data}); if (error) throw error;
        edits.set(id, data); aplica(id, data); refaz(); fecha(); openCreature(id);
      } catch (e) { msg.textContent = erro(e); } finally { ocupado = false; }
    });
    const x = el('button', '×', 'pub-close'); x.type = 'button'; x.setAttribute('aria-label', 'Fechar'); x.addEventListener('click', fecha);
    card.replaceChildren(x, form); overlay.hidden = false; card.scrollTop = 0; campos.get('name').input.focus();
  }

  const nome = document.getElementById('detailName');
  function botao() {
    document.getElementById('fichaTools')?.remove();
    const id = document.getElementById('detailRecord')?.textContent.match(/REGISTRO\s+(\S+)/)?.[1];
    if (!staff || !pode(id) || !achar(id)) return;
    const box = el('div', '', 'roar-box'); box.id = 'fichaTools';
    const b = el('button', edits.has(id) ? '✏️ Editar ficha (já editada)' : '✏️ Editar ficha', 'chip'); b.type = 'button'; b.id = 'fichaEditButton'; b.addEventListener('click', () => abrir(id));
    box.append(b); document.getElementById('detailOrigin').after(box);
  }
  if (nome) new MutationObserver(botao).observe(nome, {childList: true});

  document.addEventListener('mx:profile', event => {
    client = event.detail.client; staff = ['ADM', 'Desenvolvedor'].includes(event.detail.profile?.role);
    if (!overlay.hidden) fecha(); botao(); carregar();
  });
})();
