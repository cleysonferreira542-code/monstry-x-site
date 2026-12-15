// MONSTRY X — #marcação: escreva # e o nome de um monstro para criar um link até a ficha dele.
(() => {
  const limpa = text => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const todos = () => typeof creatures === 'object' ? [...creatures.official, ...creatures.unofficial, ...creatures.community] : [];

  // Depois do #, procura o nome mais comprido que exista. Aceita "King Ghidorah", "King_Ghidorah" e "MX-005".
  function achar(resto, lista) {
    let melhor = null;
    for (const item of lista) for (const chave of [item.name, item.id]) {
      let i = 0, j = 0; const alvo = limpa(chave), texto = limpa(resto.slice(0, chave.length + 12));
      while (i < alvo.length && j < texto.length) {
        if (texto[j] === alvo[i] || (alvo[i] === ' ' && texto[j] === '_')) { i += 1; j += 1; } else if (alvo[i] === ' ') i += 1; // #KingGhidorah
        else break;
      }
      if (i < alvo.length || /[\p{L}\p{N}]/u.test(texto[j] || '')) continue;
      if (!melhor || j > melhor.tamanho) melhor = {item, tamanho: j};
    }
    return melhor;
  }
  // Abre como se a pessoa tivesse tocado no cartão, para galeria, voz e gráficos carregarem.
  function abrir(id) {
    const node = document.createElement('button'); node.type = 'button'; node.dataset.creature = id; node.hidden = true;
    node.addEventListener('click', () => openCreature(id));
    document.body.append(node); node.click(); node.remove();
    const panel = document.querySelector('.detail-panel'); if (panel) panel.scrollTop = 0;
  }

  function linkar(root) {
    const lista = todos(), nodes = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.nodeValue.includes('#') && !node.parentElement.closest('a, button, textarea, input, select, form, .kaiju-ref')) nodes.push(node);
    for (const node of nodes) {
      const text = node.nodeValue, parts = []; let fim = 0;
      for (let pos = text.indexOf('#'); pos !== -1; pos = text.indexOf('#', pos + 1)) {
        if (pos < fim) continue;
        const found = achar(text.slice(pos + 1), lista);
        if (!found) continue;
        const link = document.createElement('button'); link.type = 'button'; link.className = 'kaiju-ref no-i18n';
        link.textContent = `#${text.slice(pos + 1, pos + 1 + found.tamanho)}`; link.title = found.item.name;
        link.addEventListener('click', () => abrir(found.item.id));
        parts.push(text.slice(fim, pos), link); fim = pos + 1 + found.tamanho;
      }
      if (parts.length) node.replaceWith(...parts, text.slice(fim));
    }
  }
  for (const id of ['detailDescription', 'detailExtra']) {
    const root = document.getElementById(id);
    if (!root) continue;
    const observer = new MutationObserver(() => { observer.disconnect(); linkar(root); observer.observe(root, {childList: true, subtree: true}); });
    observer.observe(root, {childList: true, subtree: true});
  }

  // ---------- Sugestões enquanto a pessoa escreve ----------
  const caixa = document.createElement('ul'); caixa.id = 'hashSuggest'; caixa.className = 'hash-suggest no-i18n'; caixa.hidden = true; caixa.setAttribute('role', 'listbox');
  let campo = null, inicio = 0, opcoes = [], marcada = 0;
  const fechar = () => { caixa.hidden = true; campo = null; };
  function escolher(item) {
    const depois = campo.value.slice(campo.selectionStart), texto = `#${item.name} `;
    campo.value = campo.value.slice(0, inicio) + texto + depois;
    const cursor = inicio + texto.length; campo.focus(); campo.setSelectionRange(cursor, cursor);
    campo.dispatchEvent(new Event('input', {bubbles: true})); fechar();
  }
  function pintar() {
    caixa.replaceChildren(...opcoes.map((item, index) => {
      const li = document.createElement('li'); li.textContent = `#${item.name}`; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', String(index === marcada));
      const small = document.createElement('small'); small.textContent = item.id; li.append(small);
      li.addEventListener('pointerdown', event => { event.preventDefault(); escolher(item); });
      return li;
    }));
  }
  const vale = node => node instanceof HTMLTextAreaElement && node.closest('#contribForm, #detailModal, #contribList');
  document.addEventListener('input', event => {
    const area = event.target;
    if (!vale(area)) return;
    const antes = area.value.slice(0, area.selectionStart), match = antes.match(/#([\p{L}\p{N}_\- ().]{0,30})$/u);
    if (!match) return fechar();
    const termo = limpa(match[1].replace(/_/g, ' '));
    opcoes = todos().filter(item => limpa(item.name).includes(termo) || limpa(item.id).startsWith(termo)).sort((a, b) => Number(!limpa(a.name).startsWith(termo)) - Number(!limpa(b.name).startsWith(termo))).slice(0, 6);
    if (!opcoes.length || opcoes.some(item => limpa(item.name) === termo.trim() && /\s$/.test(match[1]))) return fechar();
    campo = area; inicio = antes.length - match[0].length; marcada = 0; pintar(); area.after(caixa); caixa.hidden = false;
  });
  window.addEventListener('keydown', event => {
    if (caixa.hidden || event.target !== campo) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { marcada = (marcada + (event.key === 'ArrowDown' ? 1 : -1) + opcoes.length) % opcoes.length; pintar(); }
    else if (event.key === 'Enter' || event.key === 'Tab') escolher(opcoes[marcada]);
    else if (event.key === 'Escape') fechar();
    else return;
    event.preventDefault(); event.stopPropagation();
  }, true);
  document.addEventListener('focusout', event => { if (event.target === campo) setTimeout(() => { if (document.activeElement !== campo) fechar(); }, 150); });

  const form = document.getElementById('contribForm');
  if (form) { const dica = document.createElement('p'); dica.className = 'hash-hint'; dica.textContent = 'Dica: escreva # e o nome de um monstro para marcar a ficha dele. Ex.: #Kong'; form.prepend(dica); }
  window.mxAbrirMarcacao = abrir;
})();
