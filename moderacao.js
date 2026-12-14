// MONSTRY X — regras, pedidos de ajuda e punições. Quem decide o que pode é o banco.
(() => {
  const $ = id => document.getElementById(id);
  const el = (tag, text, className) => { const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node; };
  const button = (text, className, action) => { const node = el('button', text, className || 'chip'); node.type = 'button'; node.addEventListener('click', () => action(node)); return node; };
  const field = (tag, attrs) => Object.assign(document.createElement(tag), attrs);
  const date = value => new Date(value).toLocaleString('pt-BR', {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'});
  const NOMES = {aviso: 'Aviso', silencio: 'Silêncio', prisao: 'Prisão', banimento: 'Banimento'};
  const PADRAO = `1. Respeito sempre. Nada de xingar, humilhar, ameaçar ou perseguir alguém.
2. Proibido conteúdo impróprio (NSFW): nada sexual, pornográfico ou com violência pesada, em kaijus, fotos, figurinhas, vídeos, áudios, nomes ou bios.
3. Nada de preconceito ou discurso de ódio.
4. Não publique dados pessoais seus nem dos outros, como endereço, telefone, escola ou senha.
5. Sem spam, golpe ou link suspeito.
6. Use imagens e áudios seus ou que você tem permissão para usar.
7. Não se passe por ADM, Desenvolvedor ou outra pessoa.
8. Viu algo errado? Denuncie ou peça ajuda à equipe.`;

  let client = null, user = null, profile = null, avisados = new Set(), pedido = 0;
  const staff = () => !!user && ['ADM', 'Desenvolvedor'].includes(profile?.role);
  async function call(name, args, message) {
    if (!client) return {ok: false};
    const {data, error} = await client.rpc(name, args);
    if (!error) return {ok: true, data};
    if (message) message.textContent = error.message?.startsWith('MX: ') ? error.message.slice(4) : 'Não deu certo. Confira se o comando do banco foi rodado.';
    return {ok: false};
  }
  const note = () => { const node = el('p', '', 'auth-message'); node.setAttribute('role', 'status'); return node; };

  // ---------- Regras e aviso geral ----------
  async function loadTexts() {
    const result = await call('mx_text_get');
    const texts = Object.fromEntries((result.ok ? result.data : []).map(t => [t.key, t.body]));
    $('rulesText').textContent = texts.regras || PADRAO;
    $('siteNotice')?.remove();
    if (texts.aviso) { const bar = el('div', `📢 AVISO DA EQUIPE: ${texts.aviso}`, 'site-notice'); bar.id = 'siteNotice'; document.querySelector('.topbar').after(bar); }
    const edit = $('rulesEdit'); edit.replaceChildren();
    if (!staff()) return;
    for (const [key, title, value, rows] of [['regras', 'Editar as regras', texts.regras || PADRAO, 10], ['aviso', 'Aviso geral para todo o site (deixe vazio para tirar)', texts.aviso || '', 2]]) {
      const box = el('details'); box.append(el('summary', title));
      const area = field('textarea', {value, rows, maxLength: key === 'aviso' ? 300 : 6000, id: `edit-${key}`}); area.setAttribute('aria-label', title);
      const message = note();
      box.append(area, button('Salvar', 'chip selected', async () => { if ((await call('mx_text_set', {p_key: key, p_body: area.value}, message)).ok) loadTexts(); }), message);
      edit.append(box);
    }
  }

  // ---------- Pedir ajuda ----------
  async function loadHelp() {
    const box = $('helpBox'); box.replaceChildren();
    if (!user) { box.append(el('p', 'Entre na sua conta para pedir ajuda à equipe.', 'social-empty')); return; }
    const form = el('form', '', 'help-form');
    const subject = field('input', {id: 'helpSubject', placeholder: 'Assunto', maxLength: 80, required: true}); subject.setAttribute('aria-label', 'Assunto');
    const body = field('textarea', {id: 'helpBody', placeholder: 'Explique o que aconteceu', rows: 4, maxLength: 1000, required: true}); body.setAttribute('aria-label', 'Mensagem');
    const send = el('button', 'Enviar pedido', 'button button-primary'); send.type = 'submit';
    const message = note();
    form.append(subject, body, send, message);
    form.addEventListener('submit', async event => {
      event.preventDefault(); send.disabled = true;
      const result = await call('mx_ticket_open', {p_subject: subject.value, p_body: body.value}, message);
      send.disabled = false;
      if (result.ok) loadHelp();
    });
    const list = el('ul', '', 'contrib-list'); list.id = 'ticketList';
    box.append(form, el('h4', staff() ? 'Pedidos da comunidade' : 'Seus pedidos'), list);
    const result = await call('mx_ticket_list', undefined, message);
    if (!result.ok) return;
    list.replaceChildren(...result.data.map(ticket => {
      const item = el('li', '', 'contrib');
      item.append(el('strong', `${ticket.subject}${ticket.closed ? ' — encerrado' : ''}`), el('span', `${ticket.username} • ${date(ticket.created_at)}`), el('p', ticket.body));
      if (ticket.reply) item.append(el('p', `Resposta da equipe: ${ticket.reply}`, 'ticket-reply'));
      if (staff() && !ticket.closed) {
        const reply = field('textarea', {rows: 2, maxLength: 1000, placeholder: 'Sua resposta', value: ticket.reply}); reply.setAttribute('aria-label', 'Resposta');
        const answer = note();
        const send = close => async () => { if ((await call('mx_ticket_reply', {p_id: ticket.id, p_reply: reply.value, p_close: close}, answer)).ok) loadHelp(); };
        item.append(reply, button('Responder', 'chip selected', send(false)), button('Responder e encerrar', 'chip', send(true)), answer);
      }
      return item;
    }));
    if (!result.data.length) list.append(el('li', 'Nenhum pedido por aqui.', 'social-empty'));
  }

  // ---------- Painel de moderação ----------
  async function drawPanel() {
    const host = $('modPanel'); host.replaceChildren();
    if (!staff()) return;
    const card = el('section', '', 'team-card'); card.id = 'modCard';
    const form = el('form', '', 'mod-form');
    const name = field('input', {id: 'modUser', placeholder: 'Nome de usuário', required: true, maxLength: 24}); name.setAttribute('aria-label', 'Nome de usuário');
    const kind = field('select', {id: 'modKind'}); kind.setAttribute('aria-label', 'Punição');
    for (const [value, label] of Object.entries(NOMES)) kind.append(new Option(label, value));
    const days = field('select', {id: 'modDays'}); days.setAttribute('aria-label', 'Duração');
    for (const d of [1, 7, 30]) days.append(new Option(`${d} ${d === 1 ? 'dia' : 'dias'}`, d));
    const timed = () => { days.hidden = !['silencio', 'prisao'].includes(kind.value); }; kind.addEventListener('change', timed); timed();
    const reason = field('input', {id: 'modReason', placeholder: 'Motivo (a pessoa vai ler)', required: true, minLength: 3, maxLength: 300}); reason.setAttribute('aria-label', 'Motivo');
    const apply = el('button', 'Aplicar punição', 'button button-primary'); apply.type = 'submit';
    const message = note(); message.id = 'modMessage';
    const clear = button('Apagar foto, capa e bio', 'chip', async () => {
      if (!form.reportValidity() || !confirm(`Apagar a foto, a capa e a bio de ${name.value}?`)) return;
      if ((await call('mx_clear_profile', {p_username: name.value, p_reason: reason.value}, message)).ok) { message.textContent = 'Perfil limpo e aviso enviado.'; load(); }
    });
    form.append(name, kind, days, reason, apply, clear);
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (kind.value === 'banimento' && !confirm(`Banir ${name.value}? A conta fica travada até alguém liberar.`)) return;
      apply.disabled = true; message.textContent = '';
      const result = await call('mx_punish', {p_username: name.value, p_kind: kind.value, p_days: days.hidden ? null : Number(days.value), p_reason: reason.value}, message);
      apply.disabled = false;
      if (result.ok) { message.textContent = `${NOMES[kind.value]} aplicado em ${name.value}.`; load(); }
    });
    const list = el('ul', '', 'contrib-list'); list.id = 'punishList';
    async function load() {
      const result = await call('mx_punishment_list', undefined, message);
      if (!result.ok) return;
      list.replaceChildren(...result.data.map(p => {
        const item = el('li', '', 'contrib');
        const state = p.kind === 'aviso' ? 'enviado' : p.ativa ? (p.expires_at ? `ativa até ${date(p.expires_at)}` : 'ativa') : 'encerrada';
        item.append(el('strong', `${NOMES[p.kind]} — ${p.username}`), el('p', p.reason), el('span', `${state} • por ${p.por} • ${date(p.created_at)}`));
        if (p.ativa) item.append(el('br'), button('Retirar punição', 'chip', async () => { if (confirm(`Liberar ${p.username}?`) && (await call('mx_unpunish', {p_id: p.id}, message)).ok) load(); }));
        return item;
      }));
      if (!result.data.length) list.append(el('li', 'Nenhuma punição registrada.', 'social-empty'));
    }
    card.append(el('h3', 'Painel de moderação'), form, message, el('h4', 'Histórico'), list);
    host.append(card);
    load();
  }
  window.mxModerar = {pode: staff, abrir: username => {
    document.querySelector('.detail-close')?.click();
    const input = $('modUser');
    if (!input) return;
    input.value = username; window.mxIr?.($('modCard')); $('modCard').scrollIntoView({behavior: 'smooth'}); $('modReason').focus({preventScroll: true});
  }};

  // ---------- O que aparece para quem foi punido ----------
  async function loadStatus() {
    const vez = ++pedido;
    const result = user ? await call('mx_my_status') : {ok: false};
    if (vez !== pedido) return; // chegou um pedido mais novo
    $('punishBar')?.remove(); $('punishScreen')?.remove();
    if (!result.ok || !result.data.length) return;
    const ban = result.data.find(p => p.kind === 'banimento'), jail = result.data.find(p => p.kind === 'prisao'), mute = result.data.find(p => p.kind === 'silencio');
    const warn = result.data.find(p => p.kind === 'aviso');
    const main = ban || jail || mute;
    if (main) {
      const bar = el('div', `⛔ ${NOMES[main.kind]}${main.expires_at ? ` até ${date(main.expires_at)}` : ''}. Motivo: ${main.reason}`, 'site-notice punish-bar'); bar.id = 'punishBar';
      document.querySelector('.topbar').after(bar);
    }
    const popup = ban && !avisados.has(ban.id) ? ban : warn;
    if (!popup) return;
    const screen = el('div', '', 'pub-overlay'); screen.id = 'punishScreen';
    const card = el('section', '', 'pub-card punish-card'); card.setAttribute('role', 'alertdialog'); card.setAttribute('aria-modal', 'true');
    card.append(el('h3', popup.kind === 'banimento' ? 'Sua conta foi banida' : 'Você recebeu um aviso'), el('p', `Motivo: ${popup.reason}`));
    const ok = button(popup.kind === 'banimento' ? 'Falar com a equipe' : 'Li e entendi', 'button button-primary', async () => {
      screen.remove();
      if (popup.kind === 'banimento') { avisados.add(popup.id); window.mxIr?.($('helpCard')); $('helpCard').scrollIntoView({behavior: 'smooth'}); return; }
      await call('mx_ack', {p_id: popup.id}); loadStatus();
    });
    card.append(ok); screen.append(card); document.body.append(screen); ok.focus();
  }

  // ---------- Retirar kaiju impróprio direto da ficha ----------
  const detailName = $('detailName');
  if (detailName) new MutationObserver(() => {
    $('modRemove')?.remove();
    const id = $('detailRecord').textContent.match(/REGISTRO\s+COM-(\d+)/)?.[1];
    if (!id || !staff()) return;
    const node = button('⚠ Retirar do site (impróprio)', 'chip', async () => {
      const reason = prompt('Por que esse kaiju está sendo retirado? A pessoa vai ler.');
      if (reason === null) return;
      const message = note();
      if ((await call('mx_remove_kaiju', {p_id: Number(id), p_reason: reason}, message)).ok) location.reload();
      else { node.after(message); }
    });
    node.id = 'modRemove';
    $('detailOrigin').after(node);
  }).observe(detailName, {childList: true});

  let primeira = true;
  document.addEventListener('mx:profile', event => {
    const same = !primeira && user?.id === event.detail.user?.id && profile?.role === event.detail.profile?.role;
    ({client, user, profile} = event.detail);
    loadStatus();
    if (same) return; // não apaga o que a pessoa está escrevendo
    primeira = false;
    loadTexts(); loadHelp(); drawPanel();
  });
  $('rulesText').textContent = PADRAO;
  $('helpBox').append(el('p', 'Entre na sua conta para pedir ajuda à equipe.', 'social-empty'));
})();
