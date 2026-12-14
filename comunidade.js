// MONSTRY X — kaijus da comunidade: ficha completa, editar e excluir. As permissões ficam no banco (kaijus.sql).
(() => {
  const url = window.MONSTRY_SUPABASE_URL, key = window.MONSTRY_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes('COLE_AQUI')) return;
  let client = null, user = null, profile = null, mine = new Set(), openId = null, rows = [];
  const el = (tag, text, className) => { const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node; };
  const staff = () => ['ADM','Desenvolvedor'].includes(profile?.role);
  const message = error => String(error?.message || '').startsWith('MX: ') ? error.message.slice(4) : 'Não deu certo. Confira se o kaijus.sql foi executado.';

  const SCENES = ['MX-001','MX-002','MX-003','MX-004','MX-005','MX-006','MX-007','MX-008','MX-009','MX-010','MX-011','MX-012','MX-013','MX-014','NO-001','NO-002','NO-003'];
  const BY_TYPE = {Marinho: 'MX-001', Voador: 'MX-004', Terrestre: 'MX-008', Misto: 'NO-001', 'Cósmico': 'MX-014'};
  const FIELDS = [
    ['tipo', 'Tipo', 'select', () => [['', 'Não informado'], ...['Terrestre','Voador','Marinho','Misto','Cósmico'].map(v => [v, v])]],
    ['cenario', 'Cenário do habitat', 'select', () => [['', 'Automático (pelo tipo)'], ...SCENES.map(id => [id, window.mxArt?.(id)?.title || id])]],
    ['altura', 'Altura em metros', 'number'], ['peso', 'Peso em toneladas', 'number'],
    ['habitat', 'Onde vive', 'textarea'], ['habilidades', 'Habilidades (uma por linha)', 'textarea'],
    ['aparencia', 'Aparência e biologia', 'textarea'], ['comportamento', 'Comportamento', 'textarea']
  ];

  // Campos da ficha; usados no envio e na edição.
  window.mxKaijuFields = (values = {}) => {
    const box = el('div', '', 'kaiju-fields'), inputs = {};
    for (const [name, label, kind, options] of FIELDS) {
      const wrap = el('label', label);
      const input = el(kind === 'number' ? 'input' : kind);
      if (kind === 'number') { input.type = 'number'; input.min = '0.01'; input.step = '0.01'; }
      if (kind === 'textarea') { input.rows = 3; input.maxLength = 1500; }
      if (options) for (const [value, text] of options()) input.append(new Option(text, value));
      input.name = name; input.value = values[name] || '';
      inputs[name] = input; wrap.append(input); box.append(wrap);
    }
    return {box, read: () => Object.fromEntries(Object.entries(inputs).map(([k, i]) => [k, i.value.trim()]).filter(([, v]) => v)), reset: () => Object.values(inputs).forEach(i => { i.value = ''; })};
  };
  window.mxKaijuSummary = details => FIELDS.filter(([name]) => details?.[name] && name !== 'cenario').map(([name, label]) => `${label}: ${details[name]}`);

  function show(row) {
    const d = row.details || {}, id = `COM-${row.id}`;
    window.mxSetScene?.(id, d.cenario || BY_TYPE[d.tipo] || 'MX-008');
    const number = v => Number(v).toLocaleString('pt-BR');
    const photo = row.image_url?.startsWith(`${url}/storage/v1/object/public/perfis/`) ? row.image_url : undefined;
    dossier[id] = {photo, credit: photo ? `Imagem enviada por ${row.author}.` : undefined, behavior: d.comportamento,
      height: d.altura ? `${number(d.altura)} m` : undefined, weight: d.peso ? `${number(d.peso)} t` : undefined};
    (window.mxScale ||= {})[id] = {altura: Number(d.altura) || undefined, peso: Number(d.peso) || undefined};
    const abilities = (d.habilidades || '').split('\n').map(v => v.trim()).filter(Boolean);
    encyclopedia[id] = {ecology: d.habitat};
    return {
      id, rowId: row.id, name: row.title, description: row.content, overview: row.content,
      type: d.tipo || 'Não informado', franchise: 'Comunidade', year: String(new Date(row.sent_at).getFullYear()),
      author: row.author, biology: d.aparencia, abilities: abilities.length ? abilities : undefined,
      status: `Enviado por ${row.author}.${row.link ? ` Referência: ${row.link}` : ''}`,
      note: 'Registro enviado por um membro da comunidade; não é oficial.'
    };
  }

  async function load() {
    try {
      const response = await fetch(`${url}/rest/v1/rpc/published_kaijus`, {method: 'POST', headers: {apikey: key, 'Content-Type': 'application/json'}, body: '{}'});
      if (!response.ok) return; // comunidade.sql ainda não foi executado
      rows = await response.json();
      window.mxRestoreCovers?.();
      creatures.community = rows.map(show);
      window.mxApplyCovers?.();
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
    document.getElementById('mxManage')?.remove();
    const item = creatures.community.find(c => c.id === openId);
    const row = rows.find(r => r.id === item?.rowId);
    if (!row || !user || !(staff() || mine.has(row.id))) return;
    const box = el('section', '', 'detail-section'); box.id = 'mxManage';
    box.append(el('h3', 'Gerenciar este kaiju'));
    const bar = el('div', '', 'manage-bar');
    const edit = el('button', 'Editar ficha', 'button button-primary'); edit.type = 'button';
    const remove = el('button', 'Excluir kaiju', 'button button-ghost'); remove.type = 'button';
    const status = el('p', '', 'auth-message');
    bar.append(edit, remove); box.append(bar, status);
    edit.addEventListener('click', () => { edit.hidden = true; box.append(editForm(row, status)); });
    remove.addEventListener('click', async () => {
      if (!confirm(`Excluir "${row.title}" de vez? Não dá para desfazer.`)) return;
      remove.disabled = true;
      const {error} = await client.rpc('delete_kaiju', {p_id: row.id});
      if (error) { status.textContent = message(error); remove.disabled = false; return; }
      closeDetail(); await load(); document.dispatchEvent(new CustomEvent('mx:reload'));
    });
    document.getElementById('detailExtra').prepend(box);
  }

  function editForm(row, status) {
    const form = el('form', '', 'gallery-form');
    const title = el('input'); title.value = row.title; title.required = true; title.minLength = 3; title.maxLength = 80;
    const content = el('textarea'); content.value = row.content; content.required = true; content.minLength = 20; content.maxLength = 4000; content.rows = 5;
    const fields = window.mxKaijuFields(row.details);
    const file = el('input'); file.type = 'file'; file.accept = 'image/jpeg,image/png,image/webp';
    const wrap = (text, node) => { const label = el('label', text); label.append(node); return label; };
    const save = el('button', 'Salvar', 'button button-primary'); save.type = 'submit';
    form.append(wrap('Nome', title), wrap('Descrição', content), fields.box, wrap('Trocar foto (opcional)', file), save);
    if (!staff()) form.append(el('p', 'Depois de salvar, o kaiju sai da aba Comunidade até a equipe aprovar de novo.', 'mx-note'));
    form.addEventListener('submit', async event => {
      event.preventDefault(); save.disabled = true; status.textContent = 'Salvando...';
      let upload = null;
      try {
        if (file.files[0]) upload = await window.mxUpload(client, user.id, file.files[0], 'envio');
        const {error} = await client.rpc('update_kaiju', {p_id: row.id, p_title: title.value, p_content: content.value, p_details: fields.read(), p_image: upload?.url || null});
        if (error) throw error;
        closeDetail(); await load(); document.dispatchEvent(new CustomEvent('mx:reload'));
        alert(staff() ? 'Ficha salva!' : 'Ficha salva! Agora ela espera a aprovação da equipe.');
      } catch (error) { if (upload) await upload.remove(); status.textContent = message(error); save.disabled = false; }
    });
    return form;
  }

  document.addEventListener('mx:profile', async event => { ({client, user, profile} = event.detail); await loadMine(); drawManage(); });
  document.getElementById('catalogGrid').addEventListener('click', async event => {
    const button = event.target.closest('[data-creature]');
    if (!button) return;
    openId = button.dataset.creature; drawManage();
    if (openId.startsWith('COM-') && user) { await loadMine(); drawManage(); }
  });
  document.querySelector('[data-catalog="community"]').addEventListener('click', load);
  load();
})();
