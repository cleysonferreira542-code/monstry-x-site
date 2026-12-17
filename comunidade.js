// MONSTRY X — kaijus da comunidade: ficha completa, editar e excluir. As permissões ficam no banco (kaijus.sql).
(() => {
  const url = window.MONSTRY_SUPABASE_URL, key = window.MONSTRY_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes('COLE_AQUI')) return;
  let client = null, user = null, profile = null, mine = new Set(), openId = null, rows = [];
  const el = (tag, text, className) => { const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node; };
  const staff = () => ['ADM','Desenvolvedor'].includes(profile?.role);
  const message = error => String(error?.message || '').startsWith('MX: ') ? error.message.slice(4) : 'Não deu certo. Confira se o kaijus.sql foi executado.';

  const SCENES = ['MX-001','MX-002','MX-003','MX-004','MX-005','MX-006','MX-007','MX-008','MX-009','MX-010','MX-011','MX-012','MX-013','MX-014','NO-001','NO-002','NO-003','CID-FOGO','CID-NOITE','CID-DIA'];
  const BY_TYPE = {Mecha: 'CID-NOITE', Marinho: 'MX-001', Voador: 'MX-004', Terrestre: 'MX-008', Misto: 'NO-001', 'Cósmico': 'MX-014', 'Nanotecnológico': 'CID-NOITE'};
  const PODERES = ["Radiação atômica", "Fogo e calor", "Gelo e frio", "Eletricidade", "Poder mental", "Gravidade", "Veneno e ácido", "Som e vibração", "Sombra e escuridão", "Energia cósmica", "Natureza e plantas", "Água", "Terra e rocha", "Vento e tempestade", "Tecnologia e máquinas", "Regeneração", "Força bruta", "Outro"];
  const FIELDS = [
    ['destino', 'Em qual aba deve aparecer?', 'select', () => [['', 'Comunidade (criação sua)'], ['nao_oficial', 'Não oficiais (de jogo ou desenho, fora dos filmes)']]],
    ['layout', 'Como a ficha aparece', 'select', () => [['', 'Em abas (padrão)'], ['abas', 'Em abas'], ['pagina', 'Página longa']]],
    ['tipo', 'Tipo', 'select', () => [['', 'Não informado'], ...['Terrestre','Voador','Marinho','Misto','Cósmico','Nanotecnológico','Mecha'].map(v => [v, v])]],
    ['cenario', 'Cenário do habitat', 'select', () => [['', 'Automático (pelo tipo)'], ...(window.mxSceneIds ? window.mxSceneIds().filter(id => /^(MX|NO|CID|HAB)-/.test(id)) : SCENES).map(id => [id, window.mxSceneTitle?.(id) || window.mxArt?.(id)?.title || id])]],
    ['altura', 'Altura (ex.: 120 m, 1,5 km, 30 cm)', 'text'], ['peso', 'Peso (ex.: 85000 t, 1,5 ton, 300 kg)', 'text'],
    ['poder', 'Tipo de poder', 'select', () => [['', 'Nenhum / não informado'], ...PODERES.map(v => [v, v])]], ['poder_como', 'Como o poder funciona', 'textarea'],
    ['origem', 'Origem', 'textarea'], ['historia', 'História', 'textarea'], ['habitat', 'Onde vive', 'textarea'], ['habilidades', 'Habilidades (uma por linha)', 'textarea'],
    ['aparencia', 'Aparência e biologia', 'textarea'], ['comportamento', 'Comportamento', 'textarea', null, 'criacao_avancada'],
    ['formas', 'Formas', 'textarea', null, 'criacao_avancada'], ['evolucoes', 'Evoluções', 'textarea', null, 'criacao_avancada'],
    ['fraquezas', 'Fraquezas', 'textarea', null, 'recursos_especiais'], ['relacoes', 'Relações com outros kaijus', 'textarea', null, 'recursos_especiais']
  ];
  // Quem pode o quê vem do banco (permissoes.sql). Sem a tabela, tudo fica aberto como antes.
  const can = key => !key || (window.mxCan ? window.mxCan(key) : true);

  // Salva as descrições traduzidas. Sem id, vale para o último kaiju enviado por quem está logado.
  window.mxSalvarTraducoes = async (cli, id, tr) => {
    if (!tr || (id == null && !Object.keys(tr).length)) return;
    try { await cli.rpc('salvar_traducoes_kaiju', {p_id: id ?? null, p_traducoes: tr}); } catch { /* traducoes.sql ainda não foi executado */ }
  };
  // Campos da ficha; usados no envio e na edição.
  const IDIOMAS = [['en', 'English'], ['es', 'Español'], ['ja', '日本語'], ['fr', 'Français'], ['de', 'Deutsch'], ['it', 'Italiano'], ['ko', '한국어'], ['zh', '中文']];
  window.mxKaijuFields = (values = {}, traducoes = {}) => {
    const box = el('div', '', 'kaiju-fields'), inputs = {};
    for (const [name, label, kind, options, perm] of FIELDS) {
      const wrap = el('label', label);
      const input = el(kind === 'number' || kind === 'text' ? 'input' : kind);
      if (kind === 'text') input.type = 'text';
      if (kind === 'number') { input.type = 'number'; input.min = '0.01'; input.step = '0.01'; }
      if (name === 'peso') { input.maxLength = 60; input.placeholder = 'ex.: 85000 t · 1,5 ton · 300 kg'; }
      if (name === 'altura') { input.maxLength = 60; input.placeholder = 'ex.: 120 m · 1,5 km · 30 cm'; }
      if (kind === 'textarea') { input.rows = 3; input.maxLength = 50000; }
      if (options) for (const [value, text] of options()) {
        const opt = new Option(text, value);
        if (name === 'cenario' && window.MX_HABITATS_EXCLUSIVOS?.has(value)) { opt.textContent = `★ EXCLUSIVO — ${text}`; opt.dataset.exclusivo = '1'; opt.hidden = opt.disabled = profile?.role !== 'Desenvolvedor'; }
        input.append(opt);
      }
      input.name = name; input.value = values[name] || '';
      if (perm) { input.dataset.perm = perm; input.dataset.label = label; input.disabled = !can(perm); if (input.disabled) wrap.prepend('🔒 '); }
      inputs[name] = input; wrap.append(input); box.append(wrap);
    }
    // Descrição opcional em outros idiomas (guardada à parte, na coluna traducoes).
    const trInputs = {}, trBox = el('details', '', 'kaiju-traducoes');
    trBox.append(el('summary', 'Descrição em outros idiomas (opcional)'), el('p', 'Se quiser, escreva a descrição também em outros idiomas. Quem usar o site nesse idioma lerá o seu texto; sem tradução, aparece o texto original.', 'mx-note'));
    for (const [code, nome] of IDIOMAS) {
      const wrap = el('label', nome), input = el('textarea'); input.rows = 3; input.maxLength = 50000; input.lang = code; input.value = traducoes?.[code] || '';
      trInputs[code] = input; wrap.append(input); trBox.append(wrap);
    }
    if (Object.values(trInputs).some(i => i.value)) trBox.open = true;
    box.append(trBox);
    // Atualiza os cadeados quando o cargo muda.
    const lock = () => Object.values(inputs).filter(i => i.dataset.perm).forEach(i => { i.disabled = !can(i.dataset.perm); i.parentElement.firstChild.textContent === '🔒 ' && i.parentElement.firstChild.remove(); if (i.disabled) i.parentElement.prepend('🔒 '); });
    return {box, lock, readTr: () => Object.fromEntries(Object.entries(trInputs).map(([k, i]) => [k, i.value.trim()]).filter(([, v]) => v)), resetTr: () => Object.values(trInputs).forEach(i => { i.value = ''; }), read: () => Object.fromEntries(Object.entries(inputs).map(([k, i]) => [k, i.value.trim()]).filter(([, v]) => v)), reset: () => Object.values(inputs).forEach(i => { i.value = ''; })};
  };
  window.mxKaijuSummary = details => FIELDS.filter(([name]) => details?.[name] && name !== 'cenario').map(([name, label]) => name === 'destino' ? 'Aba escolhida: Não oficiais' : `${label}: ${details[name]}`);

  function show(row) {
    const d = row.details || {}, id = `COM-${row.id}`;
    window.mxSetScene?.(id, d.cenario || BY_TYPE[d.tipo] || 'MX-008');
    const number = v => Number(v).toLocaleString('pt-BR');
    const altura = d.altura ? (window.mxAltura ? window.mxAltura(d.altura) : {texto: d.altura}) : {};
    const peso = d.peso ? (window.mxPeso ? window.mxPeso(d.peso) : {texto: d.peso}) : {};
    const photo = row.image_url?.startsWith(`${url}/storage/v1/object/public/perfis/`) ? row.image_url : undefined;
    dossier[id] = {photo, credit: photo ? `Imagem enviada por ${row.author}.` : undefined, behavior: d.comportamento,
      height: altura.texto || undefined, weight: peso.texto || undefined};
    (window.mxScale ||= {})[id] = {altura: altura.metros || undefined, peso: peso.toneladas || undefined};
    const lang = window.MX_LANG && window.MX_LANG !== 'pt' ? window.MX_LANG : null;
    const textoTr = lang && row.traducoes?.[lang] ? row.traducoes[lang] : null;
    const abilities = (d.habilidades || '').split('\n').map(v => v.trim()).filter(Boolean);
    encyclopedia[id] = {ecology: d.habitat};
    return {
      id, rowId: row.id, name: row.title, description: textoTr || row.content, overview: textoTr || row.content,
      type: d.tipo || 'Não informado', franchise: 'Comunidade', year: String(new Date(row.sent_at).getFullYear()),
      author: row.author, layout: d.layout, biology: d.aparencia, poder: d.poder, poderComo: d.poder_como, abilities: abilities.length ? abilities : undefined,
      extraSections: [['Origem', d.origem], ['História', d.historia], ['Formas', d.formas], ['Evoluções', d.evolucoes], ['Fraquezas', d.fraquezas], ['Relações com outros kaijus', d.relacoes]],
      status: `Enviado por ${row.author}.${row.link ? ` Referência: ${row.link}` : ''}`,
      note: 'Registro enviado por um membro da comunidade; não é oficial.'
    };
  }

  async function load() {
    try {
      const response = await fetch(`${url}/rest/v1/rpc/published_kaijus`, {method: 'POST', headers: {apikey: key, 'Content-Type': 'application/json'}, body: '{}'});
      if (!response.ok) return; // comunidade.sql ainda não foi executado
      rows = await response.json();
      try {
        const r2 = await fetch(`${url}/rest/v1/rpc/kaiju_traducoes`, {method: 'POST', headers: {apikey: key, 'Content-Type': 'application/json'}, body: '{}'});
        if (r2.ok) { const mapa = Object.fromEntries((await r2.json()).map(t => [t.id, t.traducoes || {}])); rows.forEach(r => { r.traducoes = mapa[r.id] || {}; }); }
      } catch { /* sem traduções: aparece o texto original */ }
      window.mxRestoreCovers?.();
      // Os fixos do site continuam onde estão; os enviados vão para a aba escolhida.
      const items = rows.map(row => ({...show(row), place: ['oficial','nao_oficial','absoluto'].includes(row.details?.destino) ? row.details.destino : 'comunidade'}));
      const fixed = tab => (creatures[tab] || []).filter(i => !i.rowId);
      creatures.official = [...fixed('official'), ...items.filter(i => i.place === 'oficial').map(i => ({...i, note: 'Criação da comunidade escolhida para o catálogo oficial do site. Não faz parte dos filmes.'}))];
      creatures.unofficial = [...fixed('unofficial'), ...items.filter(i => i.place === 'nao_oficial')];
      creatures.community = items.filter(i => i.place === 'comunidade');
      creatures.absolutos = items.filter(i => i.place === 'absoluto');
      window.mxApplyCovers?.();
      window.mxAplicaMovidos?.();
      renderCatalog();
    } catch { /* sem conexão: o catálogo oficial continua funcionando */ }
  }
  window.mxLoadCommunity = load;

  async function loadMine() {
    mine = new Set();
    if (!user) return;
    const {data} = await client.from('mx_contributions').select('id').eq('user_id', user.id);
    mine = new Set((data || []).map(c => c.id));
  }

  function closeDetail() { document.querySelector('.detail-close').click(); }

  // Botões de editar e excluir, só para quem criou e para a equipe.
  function drawManage() {
    const aberta = document.getElementById('mxManage');
    if (aberta && aberta.dataset.id === String(openId) && aberta.querySelector('form')) return; // não apaga a ficha que está sendo editada
    aberta?.remove();
    const item = Object.values(creatures).flat().find(c => c.id === openId);
    const row = rows.find(r => r.id === item?.rowId);
    const developer = profile?.role === 'Desenvolvedor';
    if (!row || !user || !(staff() || mine.has(row.id))) return;
    const canEdit = staff() || can('atualizar_aprovadas');
    const box = el('section', '', 'detail-section'); box.id = 'mxManage'; box.dataset.id = String(openId);
    box.append(el('h3', 'Gerenciar este kaiju'));
    const bar = el('div', '', 'manage-bar');
    const edit = el('button', 'Editar ficha', 'button button-primary'); edit.type = 'button';
    const remove = el('button', 'Excluir kaiju', 'button button-ghost'); remove.type = 'button';
    const status = el('p', '', 'auth-message');
    bar.append(edit, remove); box.append(bar, status);
    if (!canEdit) { edit.disabled = true; edit.textContent = '🔒 Editar ficha'; box.append(el('p', 'Atualizar criações aprovadas libera no cargo Pesquisador Sênior.', 'mx-note')); }
    edit.addEventListener('click', () => {
      edit.hidden = true; const form = editForm(row, status);
      const cancel = el('button', 'Cancelar', 'button button-ghost'); cancel.type = 'button';
      cancel.addEventListener('click', () => { form.remove(); edit.hidden = false; status.textContent = ''; });
      form.append(cancel); box.append(form);
      form.scrollIntoView({block: 'center', behavior: 'smooth'}); form.querySelector('input')?.focus({preventScroll: true});
    });
    remove.addEventListener('click', async () => {
      if (!confirm(`Excluir "${row.title}" de vez? Não dá para desfazer.`)) return;
      remove.disabled = true;
      const {error} = await client.rpc('delete_kaiju', {p_id: row.id});
      if (error) { status.textContent = message(error); remove.disabled = false; return; }
      closeDetail(); await load(); document.dispatchEvent(new CustomEvent('mx:reload'));
    });
    if (staff()) {
      const places = [['oficial', 'official', 'Mover para Oficiais'], ['nao_oficial', 'unofficial', 'Mover para Não oficiais'], ['comunidade', 'community', 'Mover para Comunidade'], ['absoluto', 'absolutos', 'Mover para Absolutos']];
      for (const [place, tab, label] of places) {
        if (place === item.place || (place === 'oficial' && !developer)) continue;
        const move = el('button', label, 'button button-ghost'); move.type = 'button';
        move.addEventListener('click', async () => {
          if (place === 'oficial' && !confirm(`Colocar "${row.title}" nos Kaijus oficiais?`)) return;
          move.disabled = true;
          const {error} = await client.rpc('move_kaiju', {p_id: row.id, p_destino: place});
          if (error) { status.textContent = error.message?.startsWith('MX: ') ? message(error) : `Não deu certo. Motivo: ${error.message}`; move.disabled = false; return; }
          closeDetail(); await load();
          document.querySelector(`[data-catalog="${tab}"]`).click();
        });
        bar.append(move);
      }
    }
    if (staff()) {
      const dataBox = el('div', '', 'manage-bar');
      const dataLabel = el('label', 'Data de publicação'); const dataInput = el('input'); dataInput.type = 'date'; dataInput.max = new Date().toISOString().slice(0, 10);
      dataInput.value = new Date(row.sent_at).toLocaleDateString('sv-SE', {timeZone: 'America/Fortaleza'}); dataLabel.append(dataInput);
      const dataSave = el('button', 'Salvar data', 'button button-ghost'); dataSave.type = 'button';
      dataSave.addEventListener('click', async () => {
        if (!dataInput.value) { status.textContent = 'Escolha uma data.'; return; }
        dataSave.disabled = true;
        const {error} = await client.rpc('definir_data_publicacao', {p_id: row.id, p_data: dataInput.value});
        dataSave.disabled = false;
        if (error) { status.textContent = error.message?.startsWith('MX: ') ? message(error) : `Não deu certo. Motivo: ${error.message}`; return; }
        status.textContent = 'Data salva!'; await load(); document.dispatchEvent(new CustomEvent('mx:reload'));
      });
      dataBox.append(dataLabel, dataSave); box.append(dataBox);
    }
    document.getElementById('detailExtra').prepend(box);
  }

  // Também usado para corrigir um kaiju que voltou com pedido de ajustes.
  window.mxKaijuEditor = (row, status, done) => editForm(row, status, done);

  function editForm(row, status, done) {
    const form = el('form', '', 'gallery-form');
    const title = el('input'); title.value = row.title; title.required = true; title.minLength = 3; title.maxLength = 80;
    const content = el('textarea'); content.value = row.content; content.required = true; content.minLength = 20; content.maxLength = 50000; content.rows = 5;
    const fields = window.mxKaijuFields(row.details, row.traducoes);
    const file = el('input'); file.type = 'file'; file.accept = 'image/jpeg,image/png,image/webp';
    const wrap = (text, node) => { const label = el('label', text); label.append(node); return label; };
    const save = el('button', 'Salvar', 'button button-primary'); save.type = 'submit';
    form.append(wrap('Nome', title), wrap('Descrição', content), fields.box, wrap('Trocar foto (opcional)', file), save);
    if (!staff() && !done) form.append(el('p', 'Depois de salvar, o kaiju sai da aba Comunidade até a equipe aprovar de novo.', 'mx-note'));
    form.addEventListener('submit', async event => {
      event.preventDefault(); save.disabled = true; status.textContent = 'Salvando...';
      let upload = null;
      try {
        if (file.files[0]) upload = await window.mxUpload(client, user.id, file.files[0], 'envio');
        const {error} = await client.rpc('update_kaiju', {p_id: row.id, p_title: title.value, p_content: content.value, p_details: fields.read(), p_image: upload?.url || null});
        if (error) throw error;
        await window.mxSalvarTraducoes(client, row.id, fields.readTr());
        if (done) return done();
        closeDetail(); await load(); document.dispatchEvent(new CustomEvent('mx:reload'));
        alert(staff() ? 'Ficha salva!' : 'Ficha salva! Agora ela espera a aprovação da equipe.');
      } catch (error) { if (upload) await upload.remove(); status.textContent = message(error); save.disabled = false; }
    });
    return form;
  }

  document.addEventListener('mx:profile', async event => { ({client, user, profile} = event.detail); document.querySelectorAll('option[data-exclusivo]').forEach(o => { o.hidden = o.disabled = profile?.role !== 'Desenvolvedor'; }); await loadMine(); drawManage(); });
  document.addEventListener('mx:perms', drawManage);
  document.getElementById('catalogGrid').addEventListener('click', async event => {
    const button = event.target.closest('[data-creature]');
    if (!button) return;
    openId = button.dataset.creature; drawManage();
    if (openId.startsWith('COM-') && user) { await loadMine(); drawManage(); }
  });
  for (const tab of ['official','community','unofficial','absolutos']) document.querySelector(`[data-catalog="${tab}"]`).addEventListener('click', load);
  load();
})();
