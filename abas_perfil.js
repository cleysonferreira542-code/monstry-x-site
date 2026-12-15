// MONSTRY X — perfil com abas por cargo (nível 41, parte 1).
// Só organiza o que já existe na tela. Quem pode fazer o quê continua sendo decidido pelo banco (RLS e funções seguras), não por este arquivo.
(() => {
  const layout = document.querySelector('.account-layout');
  if (!layout) return;
  const DONO = {accountCard: 'login', profileCard: 'perfil', levelCard: 'perfil', contribCard: 'enviar', reviewCard: 'analise', dubReview: 'analise', developerPanel: 'equipe', meuDossie: 'perfil'};
  const ABAS = [
    ['perfil', 'Meu perfil', () => true],
    ['enviar', 'Enviar kaiju', () => true],
    ['analise', 'Análise', cargo => cargo === 'ADM' || cargo === 'Desenvolvedor'],
    ['equipe', 'Equipe', cargo => cargo === 'Desenvolvedor']
  ];
  const barra = document.createElement('div');
  barra.className = 'mx-abas'; barra.setAttribute('role', 'tablist'); barra.setAttribute('aria-label', 'Seções do perfil'); barra.hidden = true;
  layout.prepend(barra);
  const host = document.createElement('div'); host.id = 'meuDossie'; host.hidden = true; barra.after(host);
  const velho = document.getElementById('profileCard'), form = document.getElementById('profileForm');
  let cargo = null, logado = false, ativa = 'perfil', client = null, eu = null, pedido = 0;
  try { ativa = sessionStorage.getItem('mxAbaPerfil') || 'perfil'; } catch {}

  const dono = card => DONO[card.id] || 'perfil';
  function aplica() {
    for (const card of layout.children) {
      if (card === barra) continue;
      if (card === host) { card.classList.toggle('mx-aba-fora', logado && ativa !== 'perfil'); continue; }
      const d = dono(card);
      const fora = logado ? d !== ativa : false;
      card.classList.toggle('mx-aba-fora', fora);
    }
  }
  function desenha() {
    barra.hidden = !logado;
    barra.replaceChildren();
    if (!logado) return aplica();
    const permitidas = ABAS.filter(([, , ok]) => ok(cargo));
    if (!permitidas.some(([id]) => id === ativa)) ativa = 'perfil';
    for (const [id, nome] of permitidas) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip' + (id === ativa ? ' selected' : '');
      b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', id === ativa ? 'true' : 'false'); b.dataset.aba = id;
      b.textContent = nome;
      b.addEventListener('click', () => { ativa = id; try { sessionStorage.setItem('mxAbaPerfil', id); } catch {} desenha(); });
      barra.append(b);
    }
    aplica();
  }
  const clica = id => document.getElementById(id)?.click();
  async function carregaDossie() {
    const atual = ++pedido;
    if (!logado || !client || !eu) { host.hidden = true; host.replaceChildren(); velho?.classList.remove('mx-velho'); return; }
    let dados = null;
    try { const r = await client.rpc('mx_profile_card', {p_user: eu.id, p_name: null}); dados = r.error ? null : r.data; } catch { dados = null; }
    if (atual !== pedido) return;
    if (!dados || !window.mxMontarPerfil) { host.hidden = true; host.replaceChildren(); velho?.classList.remove('mx-velho'); return; } // sem o banco novo: fica o perfil antigo
    const cartao = window.mxMontarPerfil(dados);
    const acoes = document.createElement('div'); acoes.className = 'mx-dossie-acoes';
    const editar = document.createElement('button'); editar.type = 'button'; editar.className = 'button button-primary'; editar.textContent = 'Editar perfil';
    editar.addEventListener('click', () => { velho.classList.remove('mx-velho'); velho.classList.add('mx-editando'); clica('editProfileButton'); });
    const sair = document.createElement('button'); sair.type = 'button'; sair.className = 'button button-ghost'; sair.textContent = 'Sair da conta';
    sair.addEventListener('click', () => clica('logoutButton'));
    acoes.append(editar, sair); cartao.append(acoes);
    host.replaceChildren(cartao); host.hidden = false; velho?.classList.add('mx-velho');
  }
  // Ao salvar ou cancelar a edição, volta para o cartão novo.
  if (form) new MutationObserver(() => { if (form.hidden && velho?.classList.contains('mx-editando')) { velho.classList.remove('mx-editando'); velho.classList.add('mx-velho'); setTimeout(carregaDossie, 600); } }).observe(form, {attributes: true, attributeFilter: ['hidden']});
  document.addEventListener('mx:profile', event => {
    const {user, profile} = event.detail || {};
    client = event.detail?.client || null; eu = user || null;
    logado = Boolean(user);
    cargo = profile?.role || 'Membro';
    desenha(); carregaDossie();
  });
  // Painéis criados depois (como a fila de dublagem) entram na aba certa.
  new MutationObserver(aplica).observe(layout, {childList: true});
})();
