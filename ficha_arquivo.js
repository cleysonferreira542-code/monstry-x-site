// MONSTRY X — ficha em formato de arquivo da Monarch: classe de porte, medidores, abas (ou página longa) e fichas relacionadas.
// É uma camada por cima da ficha de sempre: não apaga nada, só organiza o que já está lá (foto, dublagem, idiomas, mods continuam iguais).
(() => {
  const modal = document.getElementById('detailModal'), painel = modal?.querySelector('.detail-panel'), registro = document.getElementById('detailRecord');
  if (!painel || !registro) return;
  const $ = id => document.getElementById(id);
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  const ABAS = [['resumo', 'Resumo'], ['habilidades', 'Habilidades'], ['biologia', 'Habitat e biologia'], ['historico', 'Histórico de combates'], ['arquivo', 'Arquivo e galeria']];
  const ROMANO = ['I', 'II', 'III', 'IV', 'V'];
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } };

  const abaDaSecao = n => {
    if (n.classList.contains('image-credit')) return 'resumo';
    const t = (n.dataset.sec || '').toLowerCase();
    if (!t) return n.querySelector('#mxGallery, figure') ? 'arquivo' : '';
    if (/lutou|derrotado|linha do tempo|apari|situa|hist[óo]ria|rela[çc]|origem/.test(t)) return 'historico';
    if (/habilidade|capacidade|poder|anatomia|caracter[ií]stic|formas|estados|equipament|evolu|fraqueza/.test(t)) return 'habilidades';
    if (/habitat|biolog|ecolog|comportamento|apar[êe]ncia/.test(t)) return 'biologia';
    return 'arquivo';
  };

  // Porte pela altura (metros): só um jeito visual de comparar, não é dado oficial.
  const classeDe = m => m < 15 ? 0 : m < 60 ? 1 : m < 150 ? 2 : m < 500 ? 3 : 4;
  const medidor = (rotulo, valor, pct) => {
    const box = el('div', '', 'ficha-medidor'), top = el('div', '', 'ficha-medidor-top'), barra = el('div', '', 'ficha-barra'), i = el('i');
    top.append(el('span', rotulo), el('b', valor, 'no-i18n')); i.style.width = `${Math.max(4, Math.min(100, Math.round(pct)))}%`; barra.append(i); box.append(top, barra); return box;
  };
  const medidas = () => {
    const texto = k => { const s = document.querySelector(`#detailFacts [data-fato="${k}"]`); return s ? [...s.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim() : ''; };
    const a = texto('altura'), p = texto('peso');
    const m = a && window.mxAltura ? window.mxAltura(a)?.metros : null, t = p && window.mxPeso ? window.mxPeso(p)?.toneladas : null;
    return {altura: a, peso: p, metros: m > 0 ? m : null, toneladas: t > 0 ? t : null};
  };

  function topo() {
    $('fichaTopo')?.remove();
    const id = registro.textContent.match(/REGISTRO\s+(\S+)/)?.[1];
    const c = window.mxClassificacao?.(id);
    if (!c) return;
    const caixa = el('div', '', 'ficha-topo'); caixa.id = 'fichaTopo'; caixa.dataset.aba = 'resumo';
    const classe = el('div', '', 'ficha-classe');
    classe.append(el('small', 'CLASSIFICAÇÃO'), el('strong', c.titulo));
    if (c.especie || c.papel) {
      const sub = el('div', '', 'ficha-classe-sub');
      if (c.especie) sub.append(el('span', c.especie, 'no-i18n'));
      if (c.especie && c.papel) sub.append(document.createTextNode(' · '));
      if (c.papel) sub.append(el('span', c.papel));
      classe.append(sub);
    }
    caixa.append(classe);
    const alvo = painel.querySelector('.detail-divider'); alvo ? alvo.after(caixa) : $('detailDescription').before(caixa);
  }

  function modoPadrao(id) {
    const item = typeof creatures === 'object' ? Object.values(creatures).flat().find(c => c.id === id) : null;
    if (item?.layout === 'pagina' || item?.layout === 'abas') return item.layout;
    return get('mx-ficha-modo') === 'abas' ? 'abas' : 'pagina';
  }

  function relacionadas(secao) {
    secao.querySelector('.ficha-links')?.remove();
    if (typeof creatures !== 'object') return;
    const eu = registro.textContent.match(/REGISTRO\s+(\S+)/)?.[1];
    const texto = [...secao.querySelectorAll('li, p')].map(n => n.textContent).join(' \n ').toLowerCase();
    const achados = new Map();
    for (const c of Object.values(creatures).flat().sort((a, b) => b.name.length - a.name.length)) {
      if (c.id === eu || c.name.length < 4 || achados.has(c.id)) continue;
      if (texto.includes(c.name.toLowerCase())) achados.set(c.id, c.name);
      if (achados.size >= 8) break;
    }
    if (!achados.size) return;
    const linha = el('div', '', 'ficha-links'); linha.append(el('small', 'Fichas relacionadas'));
    for (const [id, nome] of achados) {
      const b = el('button', nome, 'ficha-chip no-i18n'); b.type = 'button';
      b.addEventListener('click', () => { if (typeof openCreature === 'function') openCreature(id); });
      linha.append(b);
    }
    secao.append(linha);
  }

  function barra() {
    $('fichaAbas')?.remove();
    const caixa = el('div', '', 'ficha-abas'); caixa.id = 'fichaAbas'; caixa.setAttribute('role', 'tablist');
    const usadas = new Set(['resumo']);
    for (const n of document.querySelectorAll('#detailExtra > [data-aba]')) usadas.add(n.dataset.aba);
    for (const [chave, nome] of ABAS) {
      if (!usadas.has(chave)) continue;
      const b = el('button', nome, 'ficha-aba'); b.type = 'button'; b.dataset.alvo = chave; b.setAttribute('role', 'tab');
      b.addEventListener('click', () => escolhe(chave)); caixa.append(b);
    }
    const alterna = el('button', painel.dataset.modo === 'pagina' ? 'Em páginas' : 'Página longa', 'ficha-modo'); alterna.type = 'button'; alterna.id = 'fichaModo';
    alterna.addEventListener('click', () => {
      const novo = painel.dataset.modo === 'pagina' ? 'abas' : 'pagina';
      painel.dataset.modo = novo; set('mx-ficha-modo', novo); botaoProximo(); alterna.textContent = novo === 'pagina' ? 'Em páginas' : 'Página longa'; navPaginas();
    });
    caixa.append(alterna);
    const base = $('fichaTopo') || painel.querySelector('.detail-divider');
    base?.after(caixa);
    escolhe(painel.dataset.aba && usadas.has(painel.dataset.aba) ? painel.dataset.aba : 'resumo');
  }
  function grupos() { // primeiro bloco de cada seção, na ordem em que aparecem na página
    const vistos = new Set(), lista = [];
    for (const n of document.querySelectorAll('#detailDescription[data-aba], #detailFacts[data-aba], #detailExtra > [data-aba]')) { if (vistos.has(n.dataset.aba) || !n.offsetParent) continue; vistos.add(n.dataset.aba); lista.push(n); }
    return lista;
  }
  function rotula() {
    document.querySelectorAll('[data-pag]').forEach(n => n.removeAttribute('data-pag'));
    for (const n of grupos()) { const nome = (ABAS.find(a => a[0] === n.dataset.aba) || [])[1]; if (nome) n.dataset.pag = nome.toUpperCase(); }
  }
  const topoDe = n => n.getBoundingClientRect().top - painel.getBoundingClientRect().top + painel.scrollTop;
  function proximo() {
    const g = grupos(); const ref = painel.scrollTop + 60; const alvo = g.find(n => topoDe(n) > ref + 20);
    if (alvo) painel.scrollTo({top: Math.max(0, topoDe(alvo) - 12), behavior: 'smooth'}); else painel.scrollTo({top: 0, behavior: 'smooth'});
  }
  function botaoProximo() {
    let b = $('fichaProxima'); if (!b) { b = el('button', '', 'ficha-proxima'); b.id = 'fichaProxima'; b.type = 'button'; b.addEventListener('click', proximo); painel.append(b); }
    const g = grupos(), ref = painel.scrollTop + 60, tem = g.some(n => topoDe(n) > ref + 20);
    b.textContent = tem ? 'Ir para a próxima página ↓' : 'Voltar ao topo ↑';
    b.hidden = painel.dataset.modo !== 'pagina' || g.length < 2;
  }
  painel.addEventListener('scroll', () => { if (painel.dataset.modo === 'pagina') botaoProximo(); }, {passive: true});
  function ordem() { const u = new Set(['resumo']); for (const n of document.querySelectorAll('#detailExtra > [data-aba]')) u.add(n.dataset.aba); return ABAS.map(a => a[0]).filter(k => u.has(k)); }
  function navPaginas() {
    let nav = $('fichaNav'); if (!nav) { nav = el('div', '', 'ficha-nav'); nav.id = 'fichaNav'; painel.append(nav); }
    const o = ordem(), i = Math.max(0, o.indexOf(painel.dataset.aba || 'resumo'));
    nav.textContent = '';
    nav.hidden = painel.dataset.modo !== 'abas' || o.length < 2;
    const ant = el('button', '← Página anterior', 'ficha-nav-b'), cont = el('span', `${i + 1}/${o.length}`, 'ficha-nav-n no-i18n'), prox = el('button', i + 1 < o.length ? 'Próxima página →' : 'Voltar à primeira página', 'ficha-nav-b ficha-nav-prox');
    ant.type = prox.type = 'button'; ant.disabled = i === 0;
    ant.addEventListener('click', () => { escolhe(o[Math.max(0, i - 1)]); painel.scrollTo({top: 0, behavior: 'smooth'}); });
    prox.addEventListener('click', () => { escolhe(o[i + 1 < o.length ? i + 1 : 0]); painel.scrollTo({top: 0, behavior: 'smooth'}); });
    nav.append(ant, cont, prox);
  }
  function escolhe(chave) {
    if (painel.dataset.modo === 'pagina') { const alvo = grupos().find(n => n.dataset.aba === chave); if (alvo && chave !== 'resumo') painel.scrollTo({top: Math.max(0, topoDe(alvo) - 12), behavior: 'smooth'}); else if (chave === 'resumo') painel.scrollTo({top: 0, behavior: 'smooth'}); }
    painel.dataset.aba = chave; navPaginas();
    document.querySelectorAll('#fichaAbas .ficha-aba').forEach(b => { const on = b.dataset.alvo === chave; b.classList.toggle('selected', on); b.setAttribute('aria-selected', String(on)); });
  }

  // Marca cada pedaço da ficha com a aba dele (sem mexer no que outros arquivos colocam na ficha).
  function marca() {
    for (const id of ['detailDescription', 'detailFacts']) { const n = $(id); if (n) n.dataset.aba = 'resumo'; }
    for (const n of document.querySelectorAll('#detailExtra > *')) {
      if (n.dataset.aba) continue;
      const aba = abaDaSecao(n); if (aba) n.dataset.aba = aba;
    }
    for (const n of document.querySelectorAll('#detailExtra > [data-sec]')) if (/^(Lutou contra|Derrotado ou morto por)$/.test(n.dataset.sec) && !n.dataset.rel) { n.dataset.rel = '1'; relacionadas(n); }
  }

  let ultima = '', agenda = 0;
  function monta() {
    const id = registro.textContent.match(/REGISTRO\s+(\S+)/)?.[1];
    if (!id) return;
    const nova = id !== ultima;
    ultima = id;
    if (nova) { painel.dataset.modo = modoPadrao(id); painel.dataset.aba = 'resumo'; painel.scrollTop = 0; topo(); }
    marca();
    const abas = $('fichaAbas');
    const mudou = nova || !abas || [...document.querySelectorAll('#detailExtra > [data-aba]')].some(n => !abas.querySelector(`[data-alvo="${n.dataset.aba}"]`));
    if (mudou) barra();
    rotula(); botaoProximo();
  }
  const agendar = () => { if (agenda) return; agenda = requestAnimationFrame(() => { agenda = 0; if (!modal.hidden) monta(); }); };
  new MutationObserver(agendar).observe(registro, {childList: true, characterData: true, subtree: true});
  new MutationObserver(agendar).observe($('detailExtra'), {childList: true});
  new MutationObserver(() => { if (modal.hidden) ultima = ''; }).observe(modal, {attributes: true, attributeFilter: ['hidden']});
})();
