// MONSTRY X — menu de denúncia. Quem pode ver e fechar é decidido no banco.
(() => {
  const $ = id => document.getElementById(id);
  const el = (tag, text, className) => { const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node; };
  const button = (text, className, action) => { const node = el('button', text, className || 'chip'); node.type = 'button'; node.addEventListener('click', event => { event.stopPropagation(); action(node); }); return node; };
  const TIPOS = {kaiju: 'Kaiju da comunidade', perfil: 'Pessoa ou perfil', foto: 'Foto da galeria', dublagem: 'Dublagem', outro: 'Outra coisa'};
  const MOTIVOS = {improprio: 'Conteúdo impróprio (NSFW)', ofensa: 'Ofensa ou assédio', preconceito: 'Preconceito', spam: 'Spam ou golpe', dados: 'Dados pessoais expostos', outro: 'Outro motivo'};
  let client = null, user = null, profile = null, pedido = 0;
  const staff = () => !!user && ['ADM', 'Desenvolvedor'].includes(profile?.role);

  async function call(name, args, message) {
    if (!client) return {ok: false};
    const {data, error} = await client.rpc(name, args);
    if (!error) return {ok: true, data};
    if (message) message.textContent = error.message?.startsWith('MX: ') ? error.message.slice(4) : 'Não deu certo. Confira se o comando do banco foi rodado.';
    return {ok: false};
  }
  const select = (id, entries, label) => { const node = el('select'); node.id = id; node.setAttribute('aria-label', label); for (const [value, text] of entries) node.append(new Option(text, value)); return node; };

  // Motivo + detalhes: usado no menu e na janelinha dos botões "Denunciar".
  function fields(prefix) {
    const reason = select(`${prefix}Reason`, Object.entries(MOTIVOS), 'Motivo');
    const details = el('textarea'); details.id = `${prefix}Details`; details.rows = 3; details.maxLength = 500; details.placeholder = 'Conte o que aconteceu (opcional)'; details.setAttribute('aria-label', 'Detalhes');
    const send = el('button', 'Enviar denúncia', 'button button-primary'); send.type = 'submit';
    const message = el('p', '', 'auth-message'); message.setAttribute('role', 'status'); message.id = `${prefix}Message`;
    return {reason, details, send, message};
  }
  async function submit(f, kind, ref) {
    f.send.disabled = true; f.message.textContent = '';
    const result = await call('mx_flag', {p_kind: kind, p_ref: String(ref), p_reason: f.reason.value, p_details: f.details.value}, f.message);
    f.send.disabled = false;
    if (result.ok) { f.message.textContent = 'Denúncia enviada. A equipe vai analisar.'; f.details.value = ''; loadList(); }
    return result.ok;
  }

  // ---------- Janelinha ----------
  const overlay = el('div', '', 'pub-overlay'); overlay.id = 'flagDialog'; overlay.hidden = true;
  document.body.append(overlay);
  let voltar = null;
  const close = () => { overlay.hidden = true; overlay.replaceChildren(); voltar?.focus?.(); };
  overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
  window.addEventListener('keydown', event => { if (event.key === 'Escape' && !overlay.hidden) { event.stopPropagation(); close(); } }, true);
  window.mxDenunciar = (kind, ref, label) => {
    voltar = document.activeElement;
    const card = el('form', '', 'pub-card flag-card'); card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-label', 'Denunciar');
    const closer = button('×', 'pub-close', close); closer.setAttribute('aria-label', 'Fechar');
    card.append(closer, el('h3', '🚩 Denunciar'));
    if (!user) card.append(el('p', 'Entre na sua conta para denunciar.', 'social-empty'));
    else {
      const what = el('p', '', 'flag-what'); what.append(el('b', `${TIPOS[kind]}: `), el('span', label, 'no-i18n'));
      const f = fields('dialog');
      card.append(what, f.reason, f.details, f.send, f.message);
      card.addEventListener('submit', async event => { event.preventDefault(); if (await submit(f, kind, ref)) { f.send.hidden = true; } });
    }
    overlay.replaceChildren(card); overlay.hidden = false; closer.focus();
  };

  // ---------- Menu ----------
  function drawMenu() {
    try { drawMenuBase(); } catch (e) { const box = $('flagBox'); box?.replaceChildren(el('p', 'Não foi possível abrir o painel de denúncias agora. Feche e abra o MONSTRY X de novo.', 'social-empty')); console.error(e); }
  }
  function drawMenuBase() {
    const box = $('flagBox'); box.replaceChildren();
    if (!user) { box.append(el('p', 'Entre na sua conta para denunciar.', 'social-empty')); return; }
    const form = el('form', '', 'help-form');
    const kind = select('flagKind', ['kaiju', 'perfil', 'outro'].map(k => [k, TIPOS[k]]), 'O que você quer denunciar');
    const who = el('input'); who.id = 'flagWho'; who.maxLength = 80; who.required = true; who.setAttribute('aria-label', 'Nome');
    const kaijus = select('flagKaiju', [], 'Qual kaiju');
    const f = fields('flag');
    const adjust = () => {
      kaijus.hidden = kind.value !== 'kaiju'; who.hidden = !kaijus.hidden; who.required = !who.hidden;
      who.placeholder = kind.value === 'perfil' ? 'Nome de usuário da pessoa' : 'O que é? (ex.: um link, uma figurinha)';
      if (!kaijus.hidden) {
        const list = typeof creatures === 'object' ? creatures.community : [];
        kaijus.replaceChildren(...(list.length ? list.map(c => new Option(c.name, c.id.replace('COM-', ''))) : [new Option('Nenhum kaiju da comunidade ainda', '')]));
      }
    };
    kind.addEventListener('change', adjust); kaijus.addEventListener('focus', () => { const v = kaijus.value; adjust(); if ([...kaijus.options].some(o => o.value === v)) kaijus.value = v; });
    form.append(kind, kaijus, who, f.reason, f.details, f.send, f.message);
    form.addEventListener('submit', async event => { event.preventDefault(); if (await submit(f, kind.value, kind.value === 'kaiju' ? kaijus.value : who.value)) who.value = ''; });
    adjust();
    box.append(el('p', 'Fotos e dublagens têm o botão 🚩 ao lado delas. Mensagens do chat se denunciam na própria mensagem.', 'flag-hint'), form);
    const title = el('h4', staff() ? 'Denúncias recebidas' : 'Suas denúncias');
    const list = el('ul', '', 'contrib-list'); list.id = 'flagList';
    box.append(title);
    if (staff()) box.append(button('Ver denúncias do chat', 'chip', () => { document.querySelector('[data-social=denuncias]')?.click(); window.mxIr?.($('social')); $('social').scrollIntoView({behavior: 'smooth'}); }), button('Atualizar lista', 'chip', loadList));
    box.append(list);
    loadList();
    setTimeout(adjust, 1500); // o catálogo da comunidade chega um pouco depois
  }

  async function loadList() {
    const current = ++pedido;
    const result = await call('mx_flag_list');
    const list = $('flagList');
    if (current !== pedido || !list || !result.ok) return;
    const badge = $('flagBadge');
    const open = staff() ? result.data.filter(f => f.status === 'aberta' && !f.minha).length : 0;
    badge.textContent = open ? String(open) : ''; badge.hidden = !open;
    list.replaceChildren(...result.data.map(flag => {
      const item = el('li', '', 'contrib');
      const titulo = el('strong'); titulo.append(el('span', `${TIPOS[flag.kind]}: `), el('span', flag.creature_id && flag.kind !== 'kaiju' ? flag.creature_id : flag.label, 'no-i18n'));
      item.append(titulo, el('p', MOTIVOS[flag.reason]));
      if (flag.details) item.append(el('p', flag.details, 'no-i18n'));
      if (staff() && flag.autor) item.append(el('span', `Enviada por ${flag.autor}${flag.alvo ? ` • sobre ${flag.alvo}` : ''}`, 'flag-who'));
      item.append(el('span', {aberta: 'Aguardando a equipe', resolvida: 'Resolvida', arquivada: 'Arquivada'}[flag.status], `flag-status ${flag.status}`));
      if (flag.note) item.append(el('p', `Resposta da equipe: ${flag.note}`, 'ticket-reply'));
      if (!staff() || flag.status !== 'aberta' || flag.minha) return item;
      const actions = el('div', '', 'flag-actions');
      if (flag.creature_id) actions.append(button('Ver a ficha', 'chip', () => window.mxAbrirFicha?.(flag.creature_id)));
      if (flag.alvo) actions.append(button('Ver perfil', 'chip', () => window.mxAbrirPerfil?.({name: flag.alvo})), button('⚠ Punir', 'chip', () => window.mxModerar?.abrir(flag.alvo)));
      const note = el('input'); note.maxLength = 300; note.placeholder = 'Resposta para quem denunciou (opcional)'; note.setAttribute('aria-label', 'Resposta');
      const message = el('p', '', 'auth-message');
      const finish = status => async () => { if ((await call('mx_flag_close', {p_id: flag.id, p_status: status, p_note: note.value}, message)).ok) loadList(); };
      actions.append(button('Resolvida', 'chip selected', finish('resolvida')), button('Arquivar', 'chip', finish('arquivada')));
      item.append(note, actions, message);
      return item;
    }));
    if (!result.data.length) list.append(el('li', 'Nenhuma denúncia por aqui.', 'social-empty'));
  }

  // ---------- Botões 🚩 na ficha e nas fotos ----------
  const detailName = $('detailName');
  if (detailName) new MutationObserver(() => {
    $('flagKaijuButton')?.remove();
    const id = $('detailRecord').textContent.match(/REGISTRO\s+COM-(\d+)/)?.[1];
    if (!id) return;
    const node = button('🚩 Denunciar este kaiju', 'link-button pub-author', () => window.mxDenunciar('kaiju', id, $('detailName').textContent));
    node.id = 'flagKaijuButton';
    $('detailOrigin').after(node);
  }).observe(detailName, {childList: true});
  const extra = $('detailExtra');
  if (extra) new MutationObserver(() => {
    extra.querySelectorAll('#mxGallery figure[data-id]').forEach(figure => {
      if (figure.querySelector('.flag-photo')) return;
      figure.append(button('🚩 Denunciar foto', 'link-button flag-photo', () => window.mxDenunciar('foto', figure.dataset.id, $('detailName').textContent)));
    });
  }).observe(extra, {childList: true, subtree: true});

  let primeira = true;
  document.addEventListener('mx:profile', event => {
    const same = !primeira && user?.id === event.detail.user?.id && profile?.role === event.detail.profile?.role;
    ({client, user, profile} = event.detail);
    if (same) return;
    primeira = false;
    if (!overlay.hidden) close();
    $('flagBadge').hidden = true;
    drawMenu();
  });
  drawMenu();
  // Se o painel ficar vazio por qualquer motivo (aparelhos mais lentos), desenha de novo ao abrir a aba.
  document.addEventListener('mx:pagina', e => { if (e.detail?.page === 'denuncia' && !$('flagBox')?.children.length) drawMenu(); });
})();
