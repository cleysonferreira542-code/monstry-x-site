// MONSTRY X — ver o perfil de quem publicou kaijus, dublagens, fotos e mensagens.
(() => {
  const el = (tag, text, className) => { const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node; };
  const button = (text, className, action) => { const node = el('button', text, className || 'chip'); node.type = 'button'; if (action) node.addEventListener('click', event => { event.stopPropagation(); action(node); }); return node; };
  const mine = () => `${window.MONSTRY_SUPABASE_URL}/storage/v1/object/public/perfis/`;
  const safe = url => typeof url === 'string' && url.startsWith(mine());
  let client = null, user = null, pedido = 0, voltar = null;

  const overlay = el('div', '', 'pub-overlay'); overlay.id = 'publicProfile'; overlay.hidden = true;
  const card = el('section', '', 'pub-card'); card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-label', 'Perfil');
  overlay.append(card); document.body.append(overlay);
  function close() { pedido += 1; overlay.hidden = true; card.replaceChildren(); voltar?.focus?.(); }
  overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
  // Esc fecha só o perfil, sem fechar a ficha que está por baixo.
  window.addEventListener('keydown', event => { if (event.key === 'Escape' && !overlay.hidden) { event.stopPropagation(); close(); } }, true);

  const creature = id => typeof creatures === 'object' ? Object.values(creatures).flat().find(c => c.id === id) : null;
  // Abre a ficha pelo catálogo, para carregar tudo (galeria, voz, gráficos).
  function openCard(id) {
    const tab = Object.keys(creatures).find(key => creatures[key].some(c => c.id === id));
    if (!tab) return;
    close();
    document.querySelector('.detail-close')?.click();
    document.querySelector(`[data-catalog="${tab}"]`)?.click();
    document.querySelector('[data-grupo=""]')?.click();
    document.querySelector(`#catalogGrid [data-creature="${CSS.escape(id)}"]`)?.click();
  }

  async function open(who) {
    voltar = document.activeElement;
    const current = ++pedido;
    const closer = button('×', 'pub-close', close); closer.setAttribute('aria-label', 'Fechar perfil');
    const show = text => { card.replaceChildren(closer, el('p', text, 'social-empty')); closer.focus(); };
    overlay.hidden = false;
    if (!user) return show('Entre na sua conta para ver o perfil das pessoas.');
    show('Carregando...');
    const {data, error} = await client.rpc('mx_profile_card', {p_user: who.id || null, p_name: who.name || null});
    if (current !== pedido) return;
    if (error) return show(error.message?.startsWith('MX: ') ? error.message.slice(4) : 'O perfil público ainda não foi ligado no banco.');
    draw(data, closer);
  }

  function draw(p, closer) {
    const banner = el('div', '', 'pub-banner'); if (safe(p.banner_url)) banner.style.backgroundImage = `url("${encodeURI(p.banner_url)}")`;
    const avatar = el('i', '', 'social-avatar pub-avatar');
    if (safe(p.avatar_url)) { const img = el('img'); img.src = p.avatar_url; img.alt = ''; avatar.append(img); } else avatar.textContent = p.username.slice(0, 2).toUpperCase();
    const head = el('div', '', 'pub-head'); const names = el('div');
    names.append(el('h3', p.username), el('span', p.cargo, 'pub-rank')); head.append(avatar, names);
    const stats = el('div', '', 'pub-stats');
    for (const [value, label] of [[p.seguidores, 'SEGUIDORES'], [p.seguindo, 'SEGUINDO'], [p.amigos, 'AMIGOS'], [p.contribuicoes, 'CONTRIBUIÇÕES']]) {
      const item = el('div'); item.append(el('strong', String(value)), el('small', label)); stats.append(item);
    }
    const parts = [closer, banner, head, el('p', p.bio || 'Sem bio por enquanto.', 'pub-bio'), stats];
    if (!p.sou_eu) {
      const follow = button(p.eu_sigo ? 'Deixar de seguir' : p.me_segue ? 'Seguir de volta' : 'Seguir', p.eu_sigo ? 'chip' : 'chip selected', async node => {
        node.disabled = true;
        const {error} = await client.rpc('mx_follow', {p_user: p.id, p_on: !p.eu_sigo});
        if (error) { node.disabled = false; node.textContent = 'Não deu certo'; return; }
        open({id: p.id});
      });
      follow.id = 'pubFollow'; parts.push(follow);
      parts.push(button('🚩 Denunciar perfil', 'chip pub-flag', () => { close(); window.mxDenunciar?.('perfil', p.username, p.username); }));
      if (window.mxModerar?.pode()) parts.push(button('⚠ Moderar esta pessoa', 'chip pub-moderate', () => { close(); window.mxModerar.abrir(p.username); }));
    }
    const section = (title, nodes, empty) => { const box = el('div', '', 'pub-section'); box.append(el('h4', title)); const list = el('div', '', 'pub-list'); list.append(...nodes); if (!nodes.length) list.append(el('p', empty, 'social-empty')); box.append(list); return box; };
    parts.push(section('Kaijus publicados', p.kaijus.filter(k => creature(k.id)).map(k => button(k.title, 'chip', () => openCard(k.id))), 'Nenhum kaiju publicado ainda.'));
    parts.push(section('Dublagens', p.dublagens.filter(id => creature(id)).map(id => button(`🎙 ${creature(id).name}`, 'chip', () => openCard(id))), 'Nenhuma dublagem ainda.'));
    const photos = p.fotos.filter(safe).map(url => { const link = el('a'); link.href = url; link.target = '_blank'; link.rel = 'noopener'; const img = el('img'); img.src = url; img.alt = 'Foto publicada na galeria'; img.loading = 'lazy'; link.append(img); return link; });
    if (photos.length) { const box = section('Fotos na galeria', photos, ''); box.classList.add('pub-photos'); parts.push(box); }
    card.replaceChildren(...parts);
    closer.focus();
  }
  window.mxAbrirPerfil = open;
  window.mxAbrirFicha = openCard;

  // ---------- Onde o nome aparece ----------
  const authorButton = (name, text) => button(text || `👤 por ${name}`, 'link-button pub-author', () => open({name}));
  const grid = document.getElementById('catalogGrid');
  function markCards() {
    grid?.querySelectorAll('.creature-card').forEach(node => {
      if (node.querySelector('.pub-author')) return;
      const item = creature(node.querySelector('[data-creature]')?.dataset.creature);
      if (item?.author) node.querySelector('.card-body .detail-open').before(authorButton(item.author));
    });
  }
  if (grid) { new MutationObserver(markCards).observe(grid, {childList: true}); markCards(); }

  const detailName = document.getElementById('detailName');
  if (detailName) new MutationObserver(() => {
    document.getElementById('pubDetailAuthor')?.remove();
    const id = document.getElementById('detailRecord').textContent.match(/REGISTRO\s+(\S+)/)?.[1];
    const item = creature(id);
    if (!item?.author) return;
    const node = authorButton(item.author, `👤 Publicado por ${item.author} — ver perfil`); node.id = 'pubDetailAuthor';
    document.getElementById('detailOrigin').after(node);
  }).observe(detailName, {childList: true});

  const extra = document.getElementById('detailExtra');
  function markPhotos() {
    extra.querySelectorAll('#mxGallery figure').forEach(figure => {
      if (figure.querySelector('.pub-author')) return;
      const src = figure.querySelector('img')?.src || '';
      const id = safe(src) ? src.slice(mine().length).split('/')[0] : '';
      if (/^[0-9a-f-]{36}$/i.test(id)) figure.append(button('👤 Quem enviou', 'link-button pub-author', () => open({id})));
    });
  }
  if (extra) new MutationObserver(markPhotos).observe(extra, {childList: true, subtree: true});

  // Chat e lista de pessoas: tocar no nome ou na foto.
  const social = document.getElementById('socialRoot');
  social?.addEventListener('click', event => {
    const target = event.target.closest('.message-top strong, .message > .social-avatar, .person strong, .person > .social-avatar');
    if (!target) return;
    const name = target.closest('.message, .person').querySelector('.message-top strong, .person-info strong')?.textContent;
    if (name) open({name});
  });

  document.addEventListener('mx:profile', event => { ({client, user} = event.detail); if (!overlay.hidden) close(); markCards(); });
})();
