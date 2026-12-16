// MONSTRY X — motor de tradução: troca os textos em português pelos do idioma escolhido.
// Usa idioma/fonte.js (textos em português) e idioma/<código>.js (traduções, na mesma ordem).
(() => {
  const lang = window.MX_LANG, SRC = window.MX_SRC, TR = window.MX_TR;
  if (!lang || lang === 'pt' || !Array.isArray(SRC) || !Array.isArray(TR)) return;
  const ROWS = [];
  for (let i = 0; i < SRC.length; i++) if (TR[i]) ROWS.push([SRC[i], TR[i]]);
  // Descrição cortada no cartão: japonês, chinês e coreano ocupam mais espaço por letra.
  const CUT = {ja: 62, zh: 62, ko: 74}[lang] || 132;
  const exact = new Map(), patterns = [], lines = [];
  const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const row of ROWS) {
    const [pt, out] = row;
    if (!pt.includes('{}')) { exact.set(pt, out); if (pt.length > 132) lines.push([pt, out]); }
    else patterns.push([new RegExp(`^${pt.split('{}').map(escape).join('([\\s\\S]*?)')}$`), out]);
  }
  function translate(text) {
    const key = text.trim();
    if (!key) return text;
    let out = exact.get(key);
    if (out === undefined && key.endsWith('…')) { // descrição cortada no cartão
      const start = key.slice(0, -1), found = lines.find(([pt]) => pt.startsWith(start));
      if (found) out = `${found[1].slice(0, CUT)}…`;
    }
    if (out === undefined) for (const [regex, template] of patterns) {
      const match = key.match(regex);
      if (!match) continue;
      let index = 0;
      out = template.replace(/\{\}/g, () => { const part = match[++index] ?? ''; return exact.get(part) ?? part; });
      break;
    }
    if (out === undefined && /\n\s*\n/.test(key)) { // ficha com vários parágrafos: traduz um a um
      let hit = false;
      const parts = key.split(/(\n\s*\n)/).map(part => { if (/^\s+$/.test(part)) return part; const one = exact.get(part.trim()); if (one !== undefined) { hit = true; return one; } return part; });
      if (hit) out = parts.join('');
    }
    return out === undefined ? text : text.replace(key, () => out);
  }
  window.mxTraduzir = translate;

  // Nunca traduz o que as pessoas escreveram, nem campos que o site lê de volta.
  const SKIP = 'script, style, textarea, .no-i18n, #detailRecord, #detailName, .message p, .message-top strong, .person strong, .pub-bio, .pub-head h3';
  const ATTRS = ['placeholder', 'title', 'aria-label'];
  // A descrição da ficha só é traduzida nas fichas oficiais; o texto de kaijus da comunidade é de quem escreveu.
  const daComunidade = () => /REGISTRO\s+COM-/.test(document.getElementById('detailRecord')?.textContent || '');
  const skipped = node => { const el = node.nodeType === 1 ? node : node.parentElement; return !!el?.closest(SKIP) || (!!el?.closest('#detailDescription') && daComunidade()); };
  function text(node) {
    if (skipped(node)) return;
    const next = translate(node.nodeValue);
    if (next !== node.nodeValue) node.nodeValue = next;
  }
  function element(node) {
    if (node.closest('script, style, .no-i18n')) return;
    // Sem isto, traduzir o texto de uma opção mudaria o valor enviado ao banco.
    if (node.tagName === 'OPTION' && !node.hasAttribute('value')) node.setAttribute('value', node.textContent);
    for (const name of ATTRS) {
      const value = node.getAttribute(name);
      if (value) { const next = translate(value); if (next !== value) node.setAttribute(name, next); }
    }
  }
  function walk(root) {
    if (root.nodeType === 3) return text(root);
    if (root.nodeType !== 1) return;
    element(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.nodeType === 3) text(node); else element(node);
  }
  // O número da ficha (#detailRecord) é lido de volta por outros scripts, então o texto fica em português.
  // Aqui só se mostra a versão traduzida por cima, sem mexer no texto lido.
  function registro() {
    const rec = document.getElementById('detailRecord');
    if (!rec) return;
    const t = rec.textContent;
    if (rec.dataset.mxSrc === t) return;
    const out = translate(t);
    rec.dataset.mxSrc = t;
    if (out === t) { rec.removeAttribute('data-mx-vis'); return; }
    if (!rec.hasAttribute('data-mx-vis')) rec.style.setProperty('--mx-fs', getComputedStyle(rec).fontSize);
    rec.setAttribute('data-mx-vis', out);
  }
  const estilo = document.createElement('style');
  estilo.textContent = '#detailRecord[data-mx-vis]{font-size:0!important}#detailRecord[data-mx-vis]::before{content:attr(data-mx-vis);font-size:var(--mx-fs)}';
  document.head.append(estilo);
  new MutationObserver(changes => {
    registro();
    for (const change of changes) {
      if (change.type === 'childList') change.addedNodes.forEach(walk);
      else if (change.type === 'characterData') text(change.target);
      else element(change.target);
    }
  }).observe(document.documentElement, {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS});
  document.documentElement.lang = lang;
  walk(document.body);
  for (const name of ['confirm', 'prompt', 'alert']) {
    const original = window[name].bind(window);
    window[name] = (message, ...rest) => original(translate(String(message ?? '')), ...rest);
  }
})();
