// MONSTRY X — níveis, contribuições e moldura. As regras ficam no banco (niveis.sql).
(() => {
  const $ = id => document.getElementById(id);
  const header = document.querySelector('.login-link');
  const STAFF = {ADM: '#c0c8d2', Desenvolvedor: '#e33b42'};
  let client = null, user = null, profile = null, run = 0;
  let permissions = [], myLevel = 1;
  const KIND_PERMISSION = {'Novo kaiju': 'criar_kaiju', 'Pesquisa': 'pesquisa', 'Informação': 'enviar', 'Ficha': 'sugerir_fichas', 'Correção': 'sugerir_fichas', 'Imagem ou referência': 'sugerir_fichas'};
  const can = key => {
    if (!permissions.length || profile?.role in STAFF) return true; // sem permissoes.sql, tudo como antes
    const rule = permissions.find(p => p.key === key);
    return Boolean(rule) && myLevel >= rule.min_level;
  };
  window.mxCan = can;

  const el = (tag, text, className) => { const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node; };
  const date = value => new Date(value).toLocaleDateString('pt-BR');
  const say = (id, text, type='') => { $(id).textContent = text; $(id).className = `auth-message ${type}`.trim(); };
  const safeImage = url => typeof url === 'string' && url.startsWith(`${window.MONSTRY_SUPABASE_URL}/storage/v1/object/public/perfis/`);
  const message = error => String(error?.message || '').startsWith('MX: ') ? error.message.slice(4) : 'Não foi possível concluir. Tente novamente.';

  const thumb = src => { const img = el('img', '', 'contrib-image'); img.src = src; img.alt = 'Foto do envio'; return img; };

  // Botão do topo: foto com moldura + nome.
  function drawHeader(color) {
    const arrow = el('span', '↗');
    if (!user) return header.replaceChildren('Entrar ', arrow);
    const name = profile?.username || 'Minha conta';
    const frame = el('i', '', 'mini-frame');
    if (safeImage(profile?.avatar_url)) { const img = el('img'); img.src = profile.avatar_url; img.alt = ''; frame.append(img); }
    else frame.textContent = name.slice(0, 2).toUpperCase();
    if (color) frame.style.borderColor = color;
    header.replaceChildren(frame, el('b', name), arrow);
  }

  const kaiju = window.mxKaijuFields?.();
  if (kaiju) { kaiju.box.hidden = true; $('contribImage').closest('label').before(kaiju.box); }
  const toggleFields = () => { if (kaiju) kaiju.box.hidden = $('contribKind').value !== 'Novo kaiju'; if ($('contribKind').value === 'Novo kaiju') $('contribContent').maxLength = 50000; };
  $('contribKind').addEventListener('change', toggleFields);

  // ADM e Desenvolvedor usam o mesmo formulário só para publicar kaijus, sem fila de análise.
  function staffForm(staff) {
    if (staff) { applyLocks([]); $('contribKind').value = 'Novo kaiju'; }
    $('contribList').hidden = staff;
    $('contribCard').hidden = !staff;
    toggleFields();
  }

  // Lista do que o cargo já liberou e do que ainda falta.
  function drawPermissions(levels) {
    $('permTitle').hidden = $('permList').hidden = !permissions.length;
    $('permList').replaceChildren(...permissions.map(rule => {
      const open = can(rule.key);
      const item = el('li', '', open ? '' : 'locked');
      item.append(el('span', `${open ? '✅' : '🔒'} ${rule.label}`), el('small', levels.find(l => l.level === rule.min_level)?.name || `Nível ${rule.min_level}`));
      return item;
    }));
  }

  // Trava no formulário o que ainda não foi liberado (o banco confere de novo no envio).
  function applyLocks(levels) {
    const staff = profile?.role in STAFF;
    const select = $('contribKind');
    for (const option of select.options) {
      option.value = option.value.replace(/ 🔒.*/, '');
      const open = can(KIND_PERMISSION[option.value]);
      const rule = permissions.find(p => p.key === KIND_PERMISSION[option.value]);
      option.textContent = open ? option.value : `${option.value} 🔒 ${levels.find(l => l.level === rule?.min_level)?.name || ''}`;
      option.disabled = staff ? option.value !== 'Novo kaiju' : !open;
    }
    if (select.selectedOptions[0]?.disabled) select.value = [...select.options].find(o => !o.disabled)?.value || '';
    const full = can('texto_completo');
    $('contribContent').maxLength = $('contribKind').value === 'Novo kaiju' ? 50000 : (full ? 4000 : 1500);
    $('contribLink').disabled = !full;
    $('contribLink').placeholder = full ? 'https://' : '🔒 Libera no cargo Colaborador';
    kaiju?.lock(); toggleFields();
  }

  // Envio devolvido pela equipe: corrigir e mandar de novo.
  function fixButton(c) {
    const box = el('div');
    const button = el('button', 'Corrigir e reenviar', 'button button-primary'); button.type = 'button';
    const status = el('p', '', 'auth-message');
    box.append(button, status);
    button.addEventListener('click', () => {
      button.hidden = true;
      const done = () => { say('contribMessage', 'Reenviado! Agora aguarda a análise.', 'success'); load(); };
      if (c.kind === 'Novo kaiju') return box.append(window.mxKaijuEditor(c, status, done));
      const form = el('form');
      const title = el('input'); title.value = c.title; title.minLength = 3; title.maxLength = 80; title.required = true;
      const content = el('textarea'); content.value = c.content; content.rows = 5; content.minLength = 20; content.maxLength = 50000; content.required = true;
      const save = el('button', 'Enviar de novo', 'button button-primary'); save.type = 'submit';
      form.append(title, content, save); box.append(form);
      form.addEventListener('submit', async event => {
        event.preventDefault(); save.disabled = true;
        const {error} = await client.rpc('resubmit_contribution', {p_id: c.id, p_title: title.value, p_content: content.value});
        if (error) { status.textContent = message(error); save.disabled = false; return; }
        done();
      });
    });
    return box;
  }

  function hide() {
    for (const id of ['levelCard','contribCard','reviewCard','promoNotice']) $(id).hidden = true;
    $('profileAvatar').style.removeProperty('border-color');
  }

  async function load() {
    const current = ++run;
    if (!user) { hide(); $('contribForm').reset(); return drawHeader(); }
    drawHeader(STAFF[profile?.role]);
    const staff = profile?.role in STAFF;
    const levels = await client.from('mx_levels').select('*').order('min_contributions');
    if (current !== run) return;
    if (levels.error || !levels.data.length) return hide(); // niveis.sql ainda não foi executado
    const rules = await client.from('mx_permissions').select('*').order('min_level');
    if (current !== run) return;
    permissions = Array.isArray(rules.data) ? rules.data : [];
    const total0 = profile?.contributions_count || 0;
    myLevel = profile?.manual_level || Math.max(1, ...levels.data.filter(l => l.min_contributions <= total0).map(l => l.level));
    document.dispatchEvent(new CustomEvent('mx:perms'));
    if (staff) {
      $('levelCard').hidden = $('promoNotice').hidden = true;
      staffForm(true);
      $('profileAvatar').style.borderColor = STAFF[profile.role];
      const chosen = $('rankLevel').value;
      $('rankLevel').replaceChildren(new Option('Automático (pelas contribuições)', ''), ...levels.data.map(l => new Option(l.name, l.level)));
      $('rankLevel').value = chosen;
      return loadReview(current);
    }
    $('reviewCard').hidden = true;
    staffForm(false);
    const total = profile.contributions_count || 0;
    // Patente definida pelo Desenvolvedor vale no lugar da automática.
    const fixed = levels.data.find(l => l.level === profile.manual_level);
    const level = fixed || [...levels.data].reverse().find(l => l.min_contributions <= total) || levels.data[0];
    const next = fixed ? null : levels.data.find(l => l.min_contributions > total);
    myLevel = level.level;
    $('profileRole').textContent = permissions.length && can('selo') ? `★ ${level.name}` : level.name;
    drawPermissions(levels.data);
    applyLocks(levels.data);
    $('profileAvatar').style.borderColor = level.color;
    drawHeader(level.color);
    $('levelName').textContent = level.name; $('levelName').style.color = level.color;
    $('levelNext').textContent = fixed ? 'Patente definida pelo Desenvolvedor.' : next ? `Próximo cargo: ${next.name}` : 'Você chegou ao nível máximo.';
    $('levelText').textContent = next ? `${total} de ${next.min_contributions} contribuições aprovadas. Faltam ${next.min_contributions - total}.` : `${total} contribuições aprovadas.`;
    const percent = next ? Math.round(100 * (total - level.min_contributions) / (next.min_contributions - level.min_contributions)) : 100;
    $('levelBar').style.width = `${percent}%`; $('levelBar').style.background = level.color;
    $('levelTrack').setAttribute('aria-valuenow', percent);
    $('levelScale').replaceChildren(...levels.data.map(l => { const item = el('li', `${l.name} (${l.min_contributions})`); item.style.borderColor = l.color; return item; }));

    const [promos, mine] = await Promise.all([
      client.from('mx_promotions').select('*').order('level'),
      client.from('mx_contributions').select('*').eq('user_id', user.id).order('created_at', {ascending: false}).limit(30)
    ]);
    if (current !== run) return;
    const history = (promos.data || []).map(p => el('li', `${p.level_name}, em ${date(p.achieved_at)}`));
    $('levelHistory').replaceChildren(...(history.length ? history : [el('li', 'Ainda sem promoções.')]));
    const fresh = (promos.data || []).filter(p => !p.seen).pop();
    $('promoNotice').hidden = !fresh;
    if (fresh) $('promoText').textContent = `Parabéns! Você conquistou o cargo de ${fresh.level_name}!`;
    const items = (mine.data || []).map(c => {
      const item = el('li', '', `contrib ${c.status}`);
      item.append(el('strong', c.title), el('span', `${c.kind} • ${date(c.created_at)} • ${c.status === 'ajustes' ? 'PRECISA DE AJUSTES' : c.status.toUpperCase()}`));
      if (c.review_note) item.append(el('p', `Resposta da equipe: ${c.review_note}`));
      if (c.status === 'ajustes') item.append(fixButton(c));
      if (safeImage(c.image_url)) item.append(thumb(c.image_url));
      else if ('image_url' in c && c.status !== 'rejeitada' && !(c.kind === 'Novo kaiju' && c.status === 'aprovada' && !can('atualizar_aprovadas'))) {
        const label = el('label', 'Adicionar foto (volta para análise) ');
        const input = el('input'); input.type = 'file'; input.accept = 'image/jpeg,image/png,image/webp';
        input.addEventListener('change', async () => {
          input.disabled = true; say('contribMessage', 'Enviando foto...');
          let upload = null;
          try {
            upload = await window.mxUpload(client, user.id, input.files[0], 'envio');
            const {error} = await client.rpc('attach_contribution_image', {p_id: c.id, p_image: upload.url});
            if (error) throw error;
            say('contribMessage', 'Foto enviada! Aguarde a aprovação.', 'success'); load();
          } catch (error) { if (upload) await upload.remove(); say('contribMessage', message(error), 'error'); input.disabled = false; }
        });
        label.append(input); item.append(label);
      }
      return item;
    });
    $('contribList').replaceChildren(...(items.length ? items : [el('li', 'Você ainda não enviou nada.')]));
    $('levelCard').hidden = $('contribCard').hidden = false;
  }

  async function loadReview(current) {
    const {data, error} = await client.from('mx_contributions').select('*, profiles(username)').eq('status', 'pendente').neq('user_id', user.id).order('created_at').limit(30);
    if (current !== run) return;
    $('reviewCard').hidden = false;
    if (error) return say('reviewMessage', 'Não foi possível carregar os envios.', 'error');
    const items = data.map(c => {
      const item = el('li', '', 'contrib');
      item.append(el('strong', c.title), el('span', `${c.kind} • ${c.profiles?.username || 'conta'} • ${date(c.created_at)}`), el('p', c.content));
      for (const line of window.mxKaijuSummary?.(c.details) || []) item.append(el('p', line));
      if (c.link?.startsWith('https://')) { const a = el('a', c.link, 'text-link'); a.href = c.link; a.target = '_blank'; a.rel = 'noopener noreferrer'; item.append(a); }
      if (safeImage(c.image_url)) item.append(thumb(c.image_url));
      const note = el('input'); note.placeholder = 'Comentário (opcional)'; note.maxLength = 300; note.setAttribute('aria-label', 'Comentário');
      item.append(note);
      for (const [label, approve, style] of [['Aprovar', true, 'button-primary'], ['Rejeitar', false, 'button-ghost']]) {
        const button = el('button', label, `button ${style}`); button.type = 'button';
        button.addEventListener('click', async () => {
          item.querySelectorAll('button').forEach(b => { b.disabled = true; });
          const result = await client.rpc('review_contribution', {p_id: c.id, p_approve: approve, p_note: note.value});
          await loadReview(run);
          window.mxLoadCommunity?.();
          say('reviewMessage', result.error ? message(result.error) : approve ? 'Envio aprovado.' : 'Envio rejeitado.', result.error ? 'error' : 'success');
        });
        item.append(button);
      }
      if (permissions.length) {
        const ask = el('button', 'Pedir ajustes', 'button button-ghost'); ask.type = 'button';
        ask.addEventListener('click', async () => {
          item.querySelectorAll('button').forEach(b => { b.disabled = true; });
          const result = await client.rpc('request_changes', {p_id: c.id, p_note: note.value});
          if (result.error) { item.querySelectorAll('button').forEach(b => { b.disabled = false; }); return say('reviewMessage', message(result.error), 'error'); }
          await loadReview(run); say('reviewMessage', 'Pedido de ajustes enviado.', 'success');
        });
        item.append(ask);
      }
      return item;
    });
    $('reviewList').replaceChildren(...(items.length ? items : [el('li', 'Nenhum envio aguardando análise.')]));
  }

  document.addEventListener('mx:profile', event => {
    const same = user && event.detail.user?.id === user.id;
    ({client, user, profile} = event.detail);
    if (!same) { hide(); $('contribForm').reset(); say('contribMessage', ''); say('reviewMessage', ''); }
    load();
  });

  $('contribForm').addEventListener('submit', async event => {
    event.preventDefault();
    const button = $('contribSubmit'); button.disabled = true; say('contribMessage', 'Enviando...');
    const args = {p_kind: $('contribKind').value, p_title: $('contribTitle').value, p_content: $('contribContent').value, p_link: $('contribLink').value};
    let upload = null, error = null;
    if (kaiju && args.p_kind === 'Novo kaiju') { const details = kaiju.read(); if (Object.keys(details).length) args.p_details = details; }
    try {
      const file = $('contribImage').files[0];
      if (file) { upload = await window.mxUpload(client, user.id, file, 'envio'); args.p_image = upload.url; }
      ({error} = await client.rpc('submit_contribution', args));
      if (!error && kaiju && args.p_kind === 'Novo kaiju') await window.mxSalvarTraducoes(client, null, kaiju.readTr());
    } catch (failure) { error = failure; }
    if (error && upload) await upload.remove();
    button.disabled = false;
    if (error) return say('contribMessage', message(error), 'error');
    $('contribForm').reset(); kaiju?.reset(); kaiju?.resetTr();
    say('contribMessage', profile?.role in STAFF ? 'Kaiju publicado na aba Comunidade!' : 'Enviado! Agora aguarda a análise da equipe.', 'success');
    window.mxLoadCommunity?.();
    load();
  });

  $('rankForm').addEventListener('submit', async event => {
    event.preventDefault();
    const button = $('rankSubmit'); button.disabled = true; say('rankMessage', 'Aplicando...');
    const value = $('rankLevel').value;
    const {error} = await client.rpc('set_member_level', {p_username: $('rankUser').value, p_level: value ? Number(value) : null});
    button.disabled = false;
    if (error) return say('rankMessage', error.message?.startsWith('MX: ') ? message(error) : 'Não deu certo. Confira se o patentes.sql foi executado.', 'error');
    say('rankMessage', 'Patente aplicada! A pessoa vê ao atualizar o site.', 'success');
  });
  $('promoClose').addEventListener('click', async () => { $('promoNotice').hidden = true; await client.rpc('mark_promotions_seen'); });
  $('reviewRefresh').addEventListener('click', () => loadReview(run));
  // Ao voltar para a aba, busca aprovações e promoções novas.
  document.addEventListener('visibilitychange', () => { if (!document.hidden && user && !$('contribList').querySelector('form')) document.dispatchEvent(new CustomEvent('mx:reload')); });
})();
