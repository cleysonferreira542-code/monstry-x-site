// MONSTRY X — perfil com abas por cargo (nível 41, parte 1).
// Só organiza o que já existe na tela. Quem pode fazer o quê continua sendo decidido pelo banco (RLS e funções seguras), não por este arquivo.
(() => {
  const layout = document.querySelector('.account-layout');
  if (!layout) return;
  const DONO = {accountCard: 'login', profileCard: 'perfil', levelCard: 'perfil', contribCard: 'enviar', reviewCard: 'analise', dubReview: 'analise', developerPanel: 'equipe'};
  const ABAS = [
    ['perfil', 'Meu perfil', () => true],
    ['enviar', 'Enviar kaiju', () => true],
    ['analise', 'Análise', cargo => cargo === 'ADM' || cargo === 'Desenvolvedor'],
    ['equipe', 'Equipe', cargo => cargo === 'Desenvolvedor']
  ];
  const barra = document.createElement('div');
  barra.className = 'mx-abas'; barra.setAttribute('role', 'tablist'); barra.setAttribute('aria-label', 'Seções do perfil'); barra.hidden = true;
  layout.prepend(barra);
  let cargo = null, logado = false, ativa = 'perfil';
  try { ativa = sessionStorage.getItem('mxAbaPerfil') || 'perfil'; } catch {}

  const dono = card => DONO[card.id] || 'perfil';
  function aplica() {
    for (const card of layout.children) {
      if (card === barra) continue;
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
  document.addEventListener('mx:profile', event => {
    const {user, profile} = event.detail || {};
    logado = Boolean(user);
    cargo = profile?.role || 'Membro';
    desenha();
  });
  // Painéis criados depois (como a fila de dublagem) entram na aba certa.
  new MutationObserver(aplica).observe(layout, {childList: true});
})();
