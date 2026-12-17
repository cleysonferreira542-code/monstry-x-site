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
    const {altura, peso, metros, toneladas} = medidas();
    const caixa = el('div', '', 'ficha-topo'); caixa.id = 'fichaTopo'; caixa.dataset.aba = 'resumo';
    if (metros) {
      const classe = el('div', '', 'ficha-classe');
      classe.append(el('small', 'CLASSE'), el('strong', ROMANO[classeDe(metros)], 'no-i18n'));
      caixa.append(classe);
    }
    const col = el('div', '', 'ficha-medidores');
    if (metros) col.append(medidor('ALTURA', altura, Math.log10(Math.max(metros, 1)) / 3 * 100));
    if (toneladas) col.append(medidor('PESO', peso, (Math.log10(toneladas) + 3) / 9 * 100));
    if (col.children.length) caixa.append(col);
    if (caixa.children.length) { const alvo = painel.querySelector('.detail-divider'); alvo ? alvo.after(caixa) : $('detailDescription').before(caixa); }
  }

  function modoPadrao(id) {
    const item = typeof creatures === 'object' ? Object.values(creatures).flat().find(c => c.id === id) : null;
    if (item?.layout === 'pagina' || item?.layout === 'abas') return item.layout;
    return get('mx-ficha-modo') === 'pagina' ? 'pagina' : 'abas';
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
    const alterna = el('button', painel.dataset.modo === 'pagina' ? 'Em abas' : 'Página longa', 'ficha-modo'); alterna.type = 'button'; alterna.id = 'fichaModo';
    alterna.addEventListener('click', () => {
      const novo = painel.dataset.modo === 'pagina' ? 'abas' : 'pagina';
      painel.dataset.modo = novo; set('mx-ficha-modo', novo); alterna.textContent = novo === 'pagina' ? 'Em abas' : 'Página longa';
    });
    caixa.append(alterna);
    const base = $('fichaTopo') || painel.querySelector('.detail-divider');
    base?.after(caixa);
    escolhe(painel.dataset.aba && usadas.has(painel.dataset.aba) ? painel.dataset.aba : 'resumo');
  }
  function escolhe(chave) {
    painel.dataset.aba = chave;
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
  }
  const agendar = () => { if (agenda) return; agenda = requestAnimationFrame(() => { agenda = 0; if (!modal.hidden) monta(); }); };
  new MutationObserver(agendar).observe(registro, {childList: true, characterData: true, subtree: true});
  new MutationObserver(agendar).observe($('detailExtra'), {childList: true});
  new MutationObserver(() => { if (modal.hidden) ultima = ''; }).observe(modal, {attributes: true, attributeFilter: ['hidden']});
})();
