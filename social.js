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
      const item = button('', 'social-count', () => { tab = 'pessoas'; filter = to; search = ''; draw(); window.mxIr?.($('social')); $('social').scrollIntoView({behavior: 'smooth'}); });
      item.append(el('strong', String(value)), el('span', label)); box.append(item);
    }
    document.querySelector('#profileCard .profile-stats').after(box);
  }

  // ---------- Arquivos do chat (área privada: o endereço vale por 1 hora) ----------
  const links = new Map();
  async function mediaUrl(path) {
    if (path.startsWith('mx:')) return window.mxFigurinhas?.[path.slice(3)]?.url || '';
    const saved = links.get(path);
    if (saved && saved.until > Date.now()) return saved.url;
    const {data, error} = await client.storage.from('chat').createSignedUrl(path, 3600);
    if (error || !data?.signedUrl) return '';
    links.set(path, {url: data.signedUrl, until: Date.now() + 50 * 60000});
    return data.signedUrl;
  }
  function mediaNode(kind, path) {
    let node;
    if (kind === 'figurinha') { node = el('img', '', 'sticker'); node.alt = window.mxFigurinhas?.[path.slice(3)]?.nome || 'Figurinha'; }
    else { node = el(kind, '', `chat-${kind}`); node.controls = true; node.preload = kind === 'audio' ? 'none' : 'metadata'; if (kind === 'video') node.playsInline = true; }
    mediaUrl(path).then(url => { if (url) node.src = url; else node.replaceWith(el('p', 'Arquivo indisponível.', 'gone')); });
    return node;
  }

  const EXT = {'image/png':'png', 'image/webp':'webp', 'audio/webm':'webm', 'audio/mp4':'m4a', 'audio/ogg':'ogg', 'audio/mpeg':'mp3', 'video/mp4':'mp4', 'video/webm':'webm', 'video/quicktime':'mov'};
  async function upload(blob, folder) {
    const type = blob.type.split(';')[0];
    if (!EXT[type]) { say('Esse formato de arquivo não é aceito.', 'error'); return null; }
    if (blob.size > 15 * 1024 * 1024) { say('O arquivo passa de 15 MB. Escolha um menor ou mais curto.', 'error'); return null; }
    const path = `${user.id}/${folder}/${crypto.randomUUID()}.${EXT[type]}`;
    say('Enviando...');
    const {error} = await client.storage.from('chat').upload(path, blob, {contentType: type, upsert: false});
    if (error) { say(/bucket not found/i.test(error.message || '') ? 'Falta ligar as figurinhas no banco (rode o figurinhas_midia.sql).' : 'Não consegui enviar o arquivo. Tente de novo.', 'error'); return null; }
    say('');
    return path;
  }
  async function sendMedia(roomId, kind, media) {
    const result = await call('mx_send_media', {p_room: roomId, p_kind: kind, p_media: media});
    if (result.ok) { say(''); refresh(roomId, true); }
    return result.ok;
  }

  // Encolhe a foto escolhida para o tamanho de figurinha.
  async function makeSticker(file) {
    const image = await createImageBitmap(file);
    const scale = Math.min(1, 384 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale)); canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    const toBlob = type => new Promise(resolve => canvas.toBlob(resolve, type, .9));
    const webp = await toBlob('image/webp');
    return webp?.type === 'image/webp' ? webp : toBlob('image/png');
  }

  function stickerPanel(roomId) {
    const panel = el('div', '', 'sticker-panel'); panel.id = 'stickerPanel'; panel.hidden = true;
    const tabs = el('div', '', 'sticker-tabs');
    const grid = el('div', '', 'sticker-grid'); grid.id = 'stickerGrid';
    const file = el('input'); file.type = 'file'; file.accept = 'image/png,image/jpeg,image/webp'; file.hidden = true; file.id = 'stickerFile';
    const pick = (media, src, name) => { const item = button('', 'sticker-pick', async node => { node.disabled = true; if (await sendMedia(roomId, 'figurinha', media)) panel.hidden = true; node.disabled = false; }); item.title = name; const img = el('img'); img.src = src; img.alt = name; item.append(img); return item; };
    let current = 'prontas';
    const show = async which => {
      current = which;
      tabs.querySelectorAll('button').forEach(b => b.classList.toggle('selected', b.dataset.tab === which));
      if (which === 'prontas') { grid.replaceChildren(...Object.entries(window.mxFigurinhas || {}).map(([id, s]) => pick(`mx:${id}`, s.url, s.nome))); return; }
      grid.replaceChildren(el('p', 'Carregando...', 'social-empty'));
      const result = await call('mx_sticker_list');
      if (current !== which) return;
      const add = button('+ Criar', 'sticker-add', () => file.click());
      const items = [];
      for (const {path} of result.ok ? result.data : []) {
        const cell = el('div', '', 'sticker-cell');
        const remove = button('×', 'sticker-remove', async () => { if (confirm('Apagar esta figurinha da sua coleção?') && (await call('mx_sticker_remove', {p_path: path})).ok) show('minhas'); });
        remove.setAttribute('aria-label', 'Apagar figurinha');
        cell.append(pick(path, await mediaUrl(path), 'Minha figurinha'), remove); items.push(cell);
      }
      if (current === which) grid.replaceChildren(add, ...items);
    };
    for (const [key, label] of [['prontas','Prontas'], ['minhas','Minhas']]) { const t = button(label, 'chip', () => show(key)); t.dataset.tab = key; tabs.append(t); }
    file.addEventListener('change', async () => {
      const chosen = file.files[0]; file.value = '';
      if (!chosen) return;
      let blob = null;
      try { blob = await makeSticker(chosen); } catch { say('Não consegui ler essa imagem.', 'error'); return; }
      const path = await upload(blob, 'f');
      if (path && (await call('mx_sticker_add', {p_path: path})).ok) show('minhas');
    });
    panel.append(tabs, grid, file);
    return {panel, open: () => { panel.hidden = !panel.hidden; if (!panel.hidden) show(current); }};
  }

  // ---------- Gravação de áudio (até 1 minuto) ----------
  let recording = null, aoGravar = null;
  function stopRecording(send) {
    if (!recording) return;
    recording.send = send; clearInterval(recording.clock);
    if (recording.recorder.state !== 'inactive') recording.recorder.stop();
  }
  async function startRecording(roomId, bar) {
    if (recording) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { say('Esse navegador não grava áudio.', 'error'); return; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({audio: true}); }
    catch { say('Preciso da permissão do microfone para gravar.', 'error'); return; }
    if (recording || !bar.isConnected) { stream.getTracks().forEach(t => t.stop()); return; }
    const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported(t));
    const recorder = new MediaRecorder(stream, type ? {mimeType: type, audioBitsPerSecond: 48000} : undefined);
    const parts = [], data = {recorder, send: false, clock: null};
    const time = el('span', 'Gravando 0s', 'rec-time');
    bar.replaceChildren(time, button('Cancelar', 'chip', () => stopRecording(false)));
    bar.hidden = false;
    recorder.ondataavailable = event => { if (event.data.size) parts.push(event.data); };
    recorder.onstop = async () => {
      stream.getTracks().forEach(t => t.stop()); recording = null; bar.hidden = true; bar.replaceChildren();
      aoGravar?.();
      if (!data.send || !parts.length) return;
      const path = await upload(new Blob(parts, {type: recorder.mimeType || type || 'audio/webm'}), 'm');
      if (path) await sendMedia(roomId, 'audio', path);
    };
    let seconds = 0;
    data.clock = setInterval(() => { seconds += 1; time.textContent = `Gravando ${seconds}s`; if (seconds >= 60 || !bar.isConnected) stopRecording(seconds >= 60 && bar.isConnected); }, 1000);
    recording = data; recorder.start(); aoGravar?.();
  }

  document.addEventListener('mx:abrir-sala', e => { if (!user || !e.detail?.sala) return; tab = 'chat'; room = e.detail.sala; draw(); });

  function stop() { clearTimeout(timer); timer = null; stopRecording(false); }

  function draw() {
    stop(); say(''); document.documentElement.dataset.mxSala = '';
    if (!user) { root.replaceChildren(el('p', 'Entre na sua conta para seguir pessoas, criar grupos e conversar.', 'notice')); return; }
    const tabs = el('div', '', 'catalog-tabs');
    for (const [key, label] of [['chat','Chat'], ['pessoas','Pessoas'], ['avisos','Avisos'], ...(staff() ? [['denuncias','Denúncias']] : [])]) {
      const item = button(label, `chip${tab === key ? ' selected' : ''}`, () => { tab = key; draw(); }); item.dataset.social = key; tabs.append(item);
    }
    const body = el('div', '', 'social-body');
    root.replaceChildren(tabs, status, body);
    if (tab === 'pessoas') people(body); else if (tab === 'avisos' && window.mxAvisosPainel) window.mxAvisosPainel(body, client); else if (tab === 'denuncias' && staff()) reports(body); else chat(body);
    document.documentElement.dataset.mxSala = tab === 'chat' && room ? String(room) : '';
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
    document.documentElement.dataset.mxSala = tab === 'chat' && room ? String(room) : '';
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
    const input = el('input'); input.id = 'chatInput'; input.maxLength = 1000; input.placeholder = 'Escreva sua mensagem'; input.autocomplete = 'off'; input.setAttribute('aria-label', 'Mensagem');
    // Ícones da barra (estilo WhatsApp): figurinha à esquerda; vídeo e microfone/enviar à direita.
    const ICONES = {
      figurinha: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h10l6 6v10H4z"/><path d="M14 4v6h6"/><circle cx="9" cy="12" r="1" fill="currentColor"/><path d="M8 16c2 2 6 2 8 0"/></svg>',
      video: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="12" height="12"/><path d="M15 10l6-3v10l-6-3z"/></svg>',
      audio: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
      enviar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12L21 4l-6 16-3-7z" fill="currentColor"/></svg>'
    };
    const icone = (rotulo, key, action, tipo) => { const b = el('button', '', `chat-icone chat-icone-${key}`); b.type = 'button'; b.innerHTML = ICONES[tipo || key]; b.setAttribute('aria-label', rotulo); b.title = rotulo; b.dataset.extra = key; if (action) b.addEventListener('click', action); return b; };
    const stickers = stickerPanel(info.id);
    const recBar = el('div', '', 'rec-bar'); recBar.hidden = true;
    const video = el('input'); video.type = 'file'; video.accept = 'video/mp4,video/webm,video/quicktime'; video.hidden = true; video.id = 'videoFile';
    video.addEventListener('change', async () => {
      const chosen = video.files[0]; video.value = '';
      if (!chosen) return;
      const path = await upload(chosen, 'm');
      if (path) sendMedia(info.id, 'video', path);
    });
    const botaoFigurinha = icone('Figurinhas', 'figurinha', stickers.open);
    const botaoVideo = icone('Vídeo', 'video', () => video.click());
    // Um botão só: microfone quando a caixa está vazia; enviar quando tem texto ou quando está gravando.
    const acao = icone('Áudio', 'audio', null); acao.id = 'chatAcao';
    const pinta = () => {
      const gravando = !!recording, texto = input.value.trim().length > 0;
      const modo = gravando ? 'gravando' : texto ? 'texto' : 'mic';
      acao.dataset.modo = modo;
      acao.innerHTML = ICONES[modo === 'mic' ? 'audio' : 'enviar'];
      const rotulo = modo === 'gravando' ? 'Enviar áudio' : modo === 'texto' ? 'Enviar' : 'Áudio';
      acao.setAttribute('aria-label', rotulo); acao.title = rotulo;
      input.disabled = gravando; botaoFigurinha.disabled = botaoVideo.disabled = gravando;
    };
    aoGravar = pinta;
    const enviaTexto = async () => {
      if (!input.value.trim()) return;
      acao.disabled = true; say('');
      const result = await call('mx_send', {p_room: info.id, p_body: input.value});
      acao.disabled = false;
      if (result.ok) { input.value = ''; pinta(); refresh(info.id, true); }
      input.focus();
    };
    acao.addEventListener('click', () => {
      if (recording) { stopRecording(true); return; }
      if (input.value.trim()) { enviaTexto(); return; }
      startRecording(info.id, recBar);
    });
    input.addEventListener('input', pinta);
    form.addEventListener('submit', event => { event.preventDefault(); if (!recording) enviaTexto(); });
    form.append(botaoFigurinha, input, botaoVideo, acao);
    pinta();
    view.append(messages, stickers.panel, recBar, video, form);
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
        if (data.length) sync(list, data); else list.replaceChildren(el('li', 'Nenhuma mensagem ainda. Comece a conversa!', 'social-empty'));
        if (bottom) list.scrollTop = list.scrollHeight;
      }
    }
    clearTimeout(timer);
    timer = setTimeout(() => refresh(id), 4000);
  }

  function sync(list, data) {
    const old = new Map([...list.children].map(node => [node.dataset.id, node]));
    const next = data.map(m => {
      const key = JSON.stringify(m), node = old.get(String(m.id));
      if (node && node.dataset.key === key) return node;
      const fresh = messageItem(m); fresh.dataset.id = m.id; fresh.dataset.key = key;
      if (node) { node.replaceWith(fresh); old.set(String(m.id), fresh); }
      return fresh;
    });
    const keep = new Set(next);
    [...list.children].forEach(node => { if (!keep.has(node)) node.remove(); });
    next.forEach((node, i) => { if (list.children[i] !== node) list.insertBefore(node, list.children[i] || null); });
  }

  function messageItem(m) {
    const item = el('li', '', `message${m.minha ? ' mine' : ''}`);
    const main = el('div'); const top = el('div', '', 'message-top');
    top.append(el('strong', m.username));
    if (m.role !== 'Membro') top.append(el('em', m.role));
    top.append(el('time', new Date(m.created_at).toLocaleString('pt-BR', {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'})));
    main.append(top, !m.deleted && m.media ? mediaNode(m.kind, m.media) : el('p', m.deleted ? 'mensagem apagada' : m.body, m.deleted ? 'gone' : ''));
    const actions = el('div', '', 'message-actions');
    if (m.posso_apagar) actions.append(button('Apagar', 'link-button', async () => { if (!confirm('Apagar esta mensagem?') || !(await call('mx_delete_message', {p_id: m.id})).ok) return;
      if (m.minha && (m.kind === 'audio' || m.kind === 'video') && m.media) await client.storage.from('chat').remove([m.media]); // libera espaço
      refresh(room, true); }));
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
      item.append(el('strong', `${d.autor} em ${d.sala}`), d.media ? mediaNode(d.kind, d.media) : el('p', d.mensagem), el('span', `Denunciado por ${d.denunciante}${d.motivo ? `: ${d.motivo}` : ''}`), el('br'));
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
    stopRecording(false); links.clear(); session += 1; room = null; document.documentElement.dataset.mxSala = ''; shown = ''; tab = 'chat'; filter = 'todos'; search = '';
    draw();
  });
  draw();
})();
