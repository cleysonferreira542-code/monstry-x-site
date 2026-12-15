// MONSTRY X — detalhes do visual interno: anéis na capa e barra de situação no catálogo.
(() => {
  const total = () => typeof creatures === 'object' ? new Set(Object.values(creatures).flat().map(c => c.id)).size : 0;
  const hero = document.querySelector('.hero');
  let counter = null;
  if (hero) {
    const ring = (r, w, dash, color, extra = '', op = 1) => `<circle class="${extra}" cx="200" cy="200" r="${r}" fill="none" stroke="${color}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''} opacity="${op}"/>`;
    const box = document.createElement('div'); box.className = 'ui-rings'; box.setAttribute('aria-hidden', 'true');
    box.innerHTML = `<svg viewBox="0 0 400 400">${ring(194, 1, '', '#e33b42', '', .5)}${ring(182, 6, '110 30 40 30 200 50', '#e33b42', 'giro')}${ring(164, 2, '3 8', '#f1f3f5', 'giro volta', .45)}${ring(140, 14, '140 80 60 40', '#a91f2b', 'giro volta', .6)}${ring(116, 1, '', '#e33b42', '', .7)}${ring(104, 6, '2 9', '#e33b42', 'giro')}<path d="M200 0V26M200 374V400M0 200H26M374 200H400" stroke="#e33b42" stroke-width="2"/></svg><p><strong></strong><span>REGISTROS</span></p>`;
    counter = box.querySelector('strong');
    const scan = document.createElement('div'); scan.className = 'ui-scan'; scan.setAttribute('aria-hidden', 'true');
    hero.append(box, scan);
  }
  const heading = document.querySelector('#catalogo .section-heading');
  let status = null;
  if (heading) {
    status = document.createElement('div'); status.className = 'ui-status';
    heading.after(status);
  }
  function paint() {
    if (counter) counter.textContent = total() || 'MX';
    if (status) status.replaceChildren(...['ARQUIVO MONARCH', `${total()} REGISTROS`, 'SISTEMA ONLINE'].map(text => { const item = document.createElement('span'); item.textContent = text; return item; }));
  }
  paint();
  document.addEventListener('mx:profile', () => setTimeout(paint, 1500)); // depois que a comunidade carrega
})();
