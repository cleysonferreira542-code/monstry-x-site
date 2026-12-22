// MONSTRY X — ver o perfil de quem publicou kaijus, dublagens, fotos e mensagens.
(() => {
  const el = (tag, text, className) => { const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node; };
  const button = (text, className, action) => { const node = el('button', text, className || 'chip'); node.type = 'button'; if (action) node.addEventListener('click', event => { event.stopPropagation(); action(node); }); return node; };
  const mine = () => `${window.MONSTRY_SUPABASE_URL}/storage/v1/object/public/perfis/`;
  const safe = url => typeof url === 'string' && url.startsWith(mine());
  let client = null, user = null, pedido = 0, voltar = null;
  // Código do agente: sempre o mesmo para a mesma pessoa.
  const codigo = id => { let h = 0; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) % 10000; return `MX-AG-${String(h).padStart(4, '0')}`; };
  const desde = value => { const d = new Date(value); return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString(document.documentElement.lang || 'pt-BR', {day: '2-digit', month: '2-digit', year: 'numeric'}); };
  window.mxCodigoAgente = codigo;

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

  function build(p, closer) {
    const cor = /^#[0-9a-f]{6}$/i.test(p.cor || '') ? p.cor : '#8b95a1';
    const banner = el('div', '', 'profile-banner'); if (safe(p.banner_url)) banner.style.backgroundImage = `url("${encodeURI(p.banner_url)}")`; else banner.classList.add('sem-banner');
    const avatar = el('div', '', 'profile-avatar pub-avatar'); avatar.style.borderColor = cor;
    if (safe(p.avatar_url)) { const img = el('img'); img.src = p.avatar_url; img.alt = ''; avatar.append(img); } else avatar.textContent = p.username.slice(0, 2).toUpperCase();
    const label = el('span', 'ARQUIVO DE AGENTE ', 'profile-label'); label.append(el('b', codigo(p.id)));
    const names = el('div'); names.append(label, el('h3', p.username), el('p', `@${p.username}`));
    const head = el('div', '', 'profile-top'); head.append(avatar, names);
    const stats = el('div', '', 'profile-stats pub-stats');
    for (const [value, label2] of [[p.cargo, 'CARGO'], [p.cargo === 'Desenvolvedor' ? '∞' : p.contribuicoes, 'CONTRIBUIÇÕES'], [p.seguidores, 'SEGUIDORES'], [p.seguindo, 'SEGUINDO'], [p.amigos, 'AMIGOS']]) {
      const item = el('div'); const strong = el('strong', String(value)); if (label2 === 'CARGO') strong.style.color = cor; item.append(strong, el('span', label2)); stats.append(item);
    }
    const file = el('dl', '', 'dossie-file');
    for (const [k, v] of [['ENTRADA', desde(p.desde)], ['STATUS', 'ATIVO']]) { const row = el('div'); row.append(el('dt', k), el('dd', v)); file.append(row); }
    if (window.mxPresenca) {
      const row = el('div'), dd = el('dd', '…', 'no-i18n'); row.append(el('dt', window.mxPresencaRotulo(), 'no-i18n'), dd); file.append(row);
      window.mxPresenca(p.id, dd, Boolean(p.sou_eu));
    }
    const parts = [closer, banner, head, el('p', p.bio || 'Sem bio por enquanto.', 'profile-bio'), stats, file];
    if (p.proximo) {
      const box = el('div', '', 'dossie-prog'); box.append(el('span', `PRÓXIMO CARGO: ${p.proximo} — faltam ${p.faltam}`));
      const track = el('div', '', 'level-track'); const bar = el('div'); bar.style.width = `${Math.max(0, Math.min(100, p.progresso || 0))}%`; bar.style.background = cor; track.append(bar); box.append(track); parts.push(box);
    }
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
    return parts;
  }
  function draw(p, closer) {
    card.className = 'pub-card profile-card dossie';
    card.replaceChildren(...build(p, closer));
    closer.focus();
  }
  // O mesmo cartão do perfil público, usado dentro da página (meu perfil com abas).
  window.mxMontarPerfil = p => { const s = el('section', '', 'pub-card profile-card dossie pub-inline'); s.replaceChildren(...build(p, null).filter(Boolean)); return s; };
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

  document.addEventListener('mx:profile', event => {
    ({client, user} = event.detail); if (!overlay.hidden) close(); markCards();
    const mine = event.detail.profile, file = document.getElementById('profileFile');
    document.getElementById('profileCode').textContent = user ? `· ${codigo(user.id)}` : '';
    if (file) { file.hidden = !user; document.getElementById('profileSince').textContent = desde(mine?.created_at || user?.created_at); }
  });
})();
