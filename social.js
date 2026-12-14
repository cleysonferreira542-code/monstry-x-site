// MONSTRY X — seguidores, amigos, grupos e chat. As regras ficam no banco (social.sql).
(() => {
  const $ = id => document.getElementById(id);
  const root = $('socialRoot');
  const el = (tag, text, className) => { const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node; };
  const button = (text, className, action) => { const node = el('button', text, className || 'chip'); node.type = 'button'; if (action) node.addEventListener('click', () => action(node)); return node; };
  const staff = () => ['ADM','Desenvolvedor'].includes(profile?.role);
  let client = null, user = null, profile = null;
  let tab = 'chat', room = null, rooms = [], timer = null, shown = '', filter = 'todos', search = '', session = 0;

  const status = el('p', '', 'auth-message'); status.setAttribute('role', 'status');
  const say = (text, type='') => { status.textContent = text; status.className = `auth-message ${type}`.trim(); };
  async function call(name, args) {
    const {data, error} = await client.rpc(name, args);
    if (!error) return {ok: true, data};
    say(error.message?.startsWith('MX: ') ? error.message.slice(4) : error.code === 'PGRST202' ? 'O chat ainda não foi ligado no banco (rode o social.sql).' : 'Não foi possível concluir. Tente de novo.', 'error');
    return {ok: false};
  }

  function avatar(url, name) {
    const frame = el('i', '', 'social-avatar');
    if (typeof url === 'string' && url.startsWith(`${window.MONSTRY_SUPABASE_URL}/storage/v1/object/public/perfis/`)) { const img = el('img'); img.src = url; img.alt = ''; frame.append(img); }
    else frame.textContent = (name || '?').slice(0, 2).toUpperCase();
    return frame;
  }

  // Contagens dentro do cartão de perfil.
  async function drawCounts() {
    $('socialCounts')?.remove();
    if (!user) return;
    const current = session;
    const {data, error} = await client.rpc('mx_my_social');
    if (error || !data?.[0] || current !== session) return;
    $('socialCounts')?.remove();
    const box = el('div', '', 'profile-stats social-counts'); box.id = 'socialCounts';
    for (const [value, label, to] of [[data[0].seguidores, 'SEGUIDORES', 'seguidores'], [data[0].seguindo, 'SEGUINDO', 'seguindo'], [data[0].amigos, 'AMIGOS', 'amigos']]) {
      const item = button('', 'social-count', () => { tab = 'pessoas'; filter = to; search = ''; draw(); $('social').scrollIntoView({behavior: 'smooth'}); });
      item.append(el('strong', String(value)), el('span', label)); box.append(item);
    }
    document.querySelector('#profileCard .profile-stats').after(box);
  }

  function stop() { clearTimeout(timer); timer = null; }

  function draw() {
    stop(); say('');
    if (!user) { root.replaceChildren(el('p', 'Entre na sua conta para seguir pessoas, criar grupos e conversar.', 'notice')); return; }
    const tabs = el('div', '', 'catalog-tabs');
    for (const [key, label] of [['chat','Chat'], ['pessoas','Pessoas'], ...(staff() ? [['denuncias','Denúncias']] : [])]) {
      const item = button(label, `chip${tab === key ? ' selected' : ''}`, () => { tab = key; draw(); }); item.dataset.social = key; tabs.append(item);
    }
    const body = el('div', '', 'social-body');
    root.replaceChildren(tabs, status, body);
    if (tab === 'pessoas') people(body); else if (tab === 'denuncias' && staff()) reports(body); else chat(body);
  }

  // ---------- Pessoas ----------
  function people(body) {
    const tools = el('form', '', 'social-tools');
    const input = el('input'); input.type = 'search'; input.placeholder = 'Procurar pelo nome'; input.value = search; input.id = 'peopleSearch'; input.setAttribute('aria-label', 'Procurar pessoa');
    const select = el('select'); select.id = 'peopleFilter'; select.setAttribute('aria-label', 'Filtro');
    for (const [value, label] of [['todos','Todos'], ['amigos','Amigos'], ['seguidores','Me seguem'], ['seguindo','Eu sigo'], ['bloqueados','Bloqueados']]) select.append(new Option(label, value));
    select.value = filter;
    const go = el('button', 'Procurar', 'chip'); go.type = 'submit';
    tools.append(input, select, go);
    const list = el('ul', '', 'people-list'); list.id = 'peopleList';
    body.append(tools, list);
    let request = 0;
    const load = async () => {
      const current = ++request; search = input.value; filter = select.value;
      const result = await call('mx_people', {p_search: search, p_filter: filter});
      if (!result.ok || current !== request) return;
      list.replaceChildren(...(result.data.length ? result.data.map(p => person(p, load)) : [el('li', 'Ninguém por aqui ainda.', 'social-empty')]));
    };
    tools.addEventListener('submit', event => { event.preventDefault(); load(); });
    select.addEventListener('change', load);
    load();
  }

  function person(p, reload) {
    const item = el('li', '', 'person');
    const info = el('div', '', 'person-info');
    const relation = p.eu_sigo && p.me_segue ? ' • Amigo' : p.me_segue ? ' • Segue você' : '';
    info.append(el('strong', p.username), el('span', `${p.cargo}${relation}`), el('small', `${p.seguidores} seguidores • ${p.amigos} amigos`));
    if (p.bio) info.append(el('p', p.bio));
    const actions = el('div', '', 'person-actions');
    const act = async (node, name, args) => { node.disabled = true; say(''); const result = await call(name, args); if (result.ok) { await reload(); drawCounts(); } else node.disabled = false; };
    if (!p.bloqueei) actions.append(button(p.eu_sigo ? 'Deixar de seguir' : 'Seguir', p.eu_sigo ? 'chip' : 'chip selected', n => act(n, 'mx_follow', {p_user: p.id, p_on: !p.eu_sigo})));
    if (p.eu_sigo && p.me_segue) actions.append(button('Conversar', 'chip selected', async () => { const result = await call('mx_open_direct', {p_user: p.id}); if (result.ok) { room = result.data; tab = 'chat'; draw(); } }));
    actions.append(button(p.bloqueei ? 'Desbloquear' : 'Bloquear', 'chip', n => { if (p.bloqueei || confirm(`Bloquear ${p.username}? Vocês deixam de se seguir e você não vê as mensagens dessa pessoa.`)) act(n, 'mx_block', {p_user: p.id, p_on: !p.bloqueei}); }));
    if (staff() && !['ADM','Desenvolvedor'].includes(p.cargo)) actions.append(button(p.silenciado ? 'Liberar no chat' : 'Suspender do chat', 'chip', n => { if (confirm(`${p.silenciado ? 'Liberar' : 'Suspender'} ${p.username} no chat?`)) act(n, 'mx_chat_ban', {p_user: p.id, p_on: !p.silenciado}); }));
    item.append(avatar(p.avatar_url, p.username), info, actions);
    return item;
  }

  // ---------- Chat ----------
  function chat(body) {
    const layout = el('div', '', 'chat-layout');
    const side = el('aside', '', 'chat-rooms'); side.id = 'chatRooms';
    const view = el('section', '', 'chat-view'); view.id = 'chatView';
    layout.append(side, view); body.append(layout);
    loadRooms();
  }

  async function loadRooms() {
    const current = session;
    const result = await call('mx_room_list');
    const side = $('chatRooms');
    if (!result.ok || current !== session || !side) return;
    rooms = result.data;
    if (!rooms.some(r => r.id === room)) room = rooms[0]?.id ?? null;
    side.replaceChildren();
    for (const [kind, title] of [['publica','SALAS'], ['grupo','GRUPOS'], ['direta','AMIGOS']]) {
      const list = rooms.filter(r => r.kind === kind);
      side.append(el('h4', title));
      for (const r of list) {
        const item = button('', `room${r.id === room ? ' selected' : ''}`, () => { room = r.id; say(''); loadRooms(); });
        item.dataset.room = r.id;
        item.append(el('strong', r.name), el('span', kind === 'grupo' ? `${r.pessoas} ${r.pessoas === 1 ? 'pessoa' : 'pessoas'}${r.participo ? '' : ' • entrar'}` : kind === 'publica' ? r.description : 'Conversa privada'));
        side.append(item);
      }
      if (!list.length) side.append(el('p', kind === 'direta' ? 'Faça amigos na aba Pessoas.' : 'Nenhum grupo ainda.', 'social-empty'));
      if (kind === 'grupo') side.append(groupForm());
    }
    openRoom();
  }

  function groupForm() {
    const box = el('details', '', 'group-new'); box.append(el('summary', '+ Criar grupo'));
    const form = el('form');
    const name = el('input'); name.placeholder = 'Nome do grupo'; name.minLength = 2; name.maxLength = 40; name.required = true; name.id = 'groupName'; name.setAttribute('aria-label', 'Nome do grupo');
    const description = el('input'); description.placeholder = 'Sobre o que é (opcional)'; description.maxLength = 200; description.setAttribute('aria-label', 'Descrição do grupo');
    const create = el('button', 'Criar', 'button button-primary'); create.type = 'submit';
    form.append(name, description, create); box.append(form);
    form.addEventListener('submit', async event => {
      event.preventDefault(); create.disabled = true; say('');
      const result = await call('mx_create_group', {p_name: name.value, p_description: description.value});
      if (result.ok) { room = result.data; loadRooms(); } else create.disabled = false;
    });
    return box;
  }

  function openRoom() {
    stop(); shown = '';
    const view = $('chatView'); const info = rooms.find(r => r.id === room);
    if (!view) return;
    view.replaceChildren();
    if (!info) return;
    const head = el('div', '', 'chat-head');
    head.append(el('h3', info.name));
    if (info.kind === 'grupo') {
      if (info.participo && !info.sou_dono) head.append(button('Sair do grupo', 'chip', async () => { if ((await call('mx_join', {p_room: info.id, p_on: false})).ok) loadRooms(); }));
      if (info.sou_dono || staff()) head.append(button('Apagar grupo', 'chip', async () => { if (confirm(`Apagar o grupo "${info.name}" e todas as mensagens?`) && (await call('mx_delete_group', {p_room: info.id})).ok) { room = null; loadRooms(); } }));
    }
    view.append(head);
    if (info.description) view.append(el('p', info.description, 'social-empty'));
    if (!info.participo) {
      view.append(button('Entrar no grupo', 'button button-primary', async () => { if ((await call('mx_join', {p_room: info.id, p_on: true})).ok) loadRooms(); }));
      return;
    }
    const messages = el('ul', '', 'chat-messages'); messages.id = 'chatMessages'; messages.setAttribute('aria-live', 'polite');
    const form = el('form', '', 'chat-form');
    const input = el('input'); input.id = 'chatInput'; input.maxLength = 1000; input.placeholder = 'Escreva sua mensagem'; input.required = true; input.autocomplete = 'off'; input.setAttribute('aria-label', 'Mensagem');
    const send = el('button', 'Enviar', 'button button-primary'); send.type = 'submit';
    form.append(input, send);
    form.addEventListener('submit', async event => {
      event.preventDefault(); if (!input.value.trim()) return;
      send.disabled = true; say('');
      const result = await call('mx_send', {p_room: info.id, p_body: input.value});
      send.disabled = false;
      if (result.ok) { input.value = ''; refresh(info.id, true); }
      input.focus();
    });
    view.append(messages, form);
    refresh(info.id, true);
  }

  // Busca mensagens novas a cada 4 segundos, só com a sala aberta e a aba visível.
  async function refresh(id, force) {
    clearTimeout(timer);
    const current = session, list = $('chatMessages');
    if (!list || id !== room) return;
    if (force || !document.hidden) {
      const {data, error} = await client.rpc('mx_message_list', {p_room: id});
      if (current !== session || id !== room || list !== $('chatMessages')) return;
      const key = JSON.stringify(data);
      if (!error && key !== shown) {
        const bottom = !shown || list.scrollHeight - list.scrollTop - list.clientHeight < 60;
        shown = key;
        list.replaceChildren(...(data.length ? data.map(messageItem) : [el('li', 'Nenhuma mensagem ainda. Comece a conversa!', 'social-empty')]));
        if (bottom) list.scrollTop = list.scrollHeight;
      }
    }
    clearTimeout(timer);
    timer = setTimeout(() => refresh(id), 4000);
  }

  function messageItem(m) {
    const item = el('li', '', `message${m.minha ? ' mine' : ''}`);
    const main = el('div'); const top = el('div', '', 'message-top');
    top.append(el('strong', m.username));
    if (m.role !== 'Membro') top.append(el('em', m.role));
    top.append(el('time', new Date(m.created_at).toLocaleString('pt-BR', {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'})));
    main.append(top, el('p', m.deleted ? 'mensagem apagada' : m.body, m.deleted ? 'gone' : ''));
    const actions = el('div', '', 'message-actions');
    if (m.posso_apagar) actions.append(button('Apagar', 'link-button', async () => { if (confirm('Apagar esta mensagem?') && (await call('mx_delete_message', {p_id: m.id})).ok) refresh(room, true); }));
    if (!m.minha && !m.deleted) actions.append(button('Denunciar', 'link-button', async () => {
      const reason = prompt('Por que você está denunciando essa mensagem?');
      if (reason !== null && (await call('mx_report', {p_id: m.id, p_reason: reason})).ok) say('Denúncia enviada para a equipe.', 'success');
    }));
    main.append(actions);
    item.append(avatar(m.avatar_url, m.username), main);
    return item;
  }

  // ---------- Denúncias (equipe) ----------
  async function reports(body) {
    const list = el('ul', '', 'contrib-list'); list.id = 'reportList'; body.append(list);
    const result = await call('mx_report_list');
    if (!result.ok) return;
    list.replaceChildren(...(result.data.length ? result.data.map(d => {
      const item = el('li', '', 'contrib');
      item.append(el('strong', `${d.autor} em ${d.sala}`), el('p', d.mensagem), el('span', `Denunciado por ${d.denunciante}${d.motivo ? `: ${d.motivo}` : ''}`), el('br'));
      for (const [label, remove] of [['Apagar mensagem', true], ['Ignorar', false]]) item.append(button(label, 'chip', async () => { if ((await call('mx_resolve_report', {p_id: d.id, p_delete: remove})).ok) draw(); }));
      item.append(button('Suspender autor do chat', 'chip', async () => { if (confirm(`Suspender ${d.autor} do chat?`) && (await call('mx_chat_ban', {p_user: d.autor_id, p_on: true})).ok) say(`${d.autor} foi suspenso do chat.`, 'success'); }));
      return item;
    }) : [el('li', 'Nenhuma denúncia. 🎉', 'social-empty')]));
  }

  document.addEventListener('mx:profile', event => {
    const same = user && event.detail.user?.id === user.id && profile?.role === event.detail.profile?.role;
    ({client, user, profile} = event.detail);
    drawCounts();
    if (same) return; // não apaga o que a pessoa está digitando
    session += 1; room = null; shown = ''; tab = 'chat'; filter = 'todos'; search = '';
    draw();
  });
  draw();
})();
