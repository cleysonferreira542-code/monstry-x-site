// MONSTRY X — figurinhas prontas (desenhos originais feitos para este site).
(() => {
  const svg = inner => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">${inner}</svg>`);
  const txt = (t, y, size, color = '#fff') => `<text x="100" y="${y}" text-anchor="middle" font-family="Impact,'Arial Black',sans-serif" font-size="${size}" fill="${color}" stroke="#12060a" stroke-width="7" paint-order="stroke">${t}</text>`;
  const disc = color => `<circle cx="100" cy="100" r="94" fill="${color}" stroke="#fff" stroke-width="8"/>`;
  // Bichinho original: redondo, um olho e dois chifres.
  const bicho = (corpo, boca, extra = '') => `<path d="M52 62L40 18l38 28zM148 62l12-44-38 28z" fill="#f5d9a8" stroke="#12060a" stroke-width="5" stroke-linejoin="round"/><ellipse cx="100" cy="108" rx="74" ry="70" fill="${corpo}" stroke="#12060a" stroke-width="6"/><circle cx="100" cy="90" r="27" fill="#fff" stroke="#12060a" stroke-width="5"/><circle cx="103" cy="93" r="11" fill="#12060a"/><circle cx="108" cy="87" r="4" fill="#fff"/>${boca}${extra}`;
  const riso = '<path d="M64 132q36 34 72 0z" fill="#5a0f18" stroke="#12060a" stroke-width="5"/><path d="M76 134l8 10 8-10M108 134l8 10 8-10" fill="#fff"/>';
  const lista = {
    oi: ['Oi!', bicho('#4fbf6a', riso) + txt('OI!', 188, 42)],
    kkk: ['KKKK', bicho('#e8a33b', riso, '<path d="M60 96q-16 12-12 26M140 96q16 12 12 26" stroke="#7fd8ff" stroke-width="8" fill="none" stroke-linecap="round"/>') + txt('KKKK', 188, 42)],
    triste: ['Triste', bicho('#5b7fd1', '<path d="M70 150q30-26 60 0" fill="none" stroke="#12060a" stroke-width="7" stroke-linecap="round"/>', '<path d="M118 112q14 20 0 26-14-6 0-26z" fill="#bfe9ff"/>')],
    bravo: ['Bravo', bicho('#d8434a', '<path d="M68 146l12-12 12 12 12-12 12 12 12-12" fill="none" stroke="#12060a" stroke-width="7" stroke-linejoin="round"/>', '<path d="M62 62l66 20" stroke="#12060a" stroke-width="10" stroke-linecap="round"/>')],
    sono: ['Sono', bicho('#8a6fc9', '<ellipse cx="100" cy="146" rx="12" ry="15" fill="#5a0f18"/>', '<path d="M72 90a28 28 0 0 1 56 0z" fill="#8a6fc9" stroke="#12060a" stroke-width="5"/>' + txt('Zzz', 44, 34, '#bfe9ff'))],
    rugido: ['Rugido', disc('#a91f2b') + '<path d="M38 66l20 14M162 66l-20 14M30 100h24M170 100h-24M38 134l20-14M162 134l-20-14" stroke="#ffd27a" stroke-width="9" stroke-linecap="round"/>' + txt('GRRAAA!', 116, 40)],
    alerta: ['Alerta Titã', '<path d="M100 8l94 166H6z" fill="#ffc933" stroke="#12060a" stroke-width="8" stroke-linejoin="round"/><path d="M92 62h16l-4 56h-8z" fill="#12060a"/><circle cx="100" cy="134" r="9" fill="#12060a"/>' + txt('ALERTA TITÃ', 196, 26)],
    pegada: ['Pegada', disc('#1b2430') + '<g fill="#e33b42"><ellipse cx="100" cy="128" rx="34" ry="40"/><path d="M58 92L34 40l42 36zM90 76l10-60 10 60zM142 92l24-52-42 36z"/></g>'],
    fogo: ['Pegou fogo', disc('#2a1017') + '<path d="M100 24c10 40 56 54 56 100a56 56 0 0 1-112 0c0-26 14-40 24-52 2 16 8 24 16 28-6-30 2-56 16-76z" fill="#ff7a2a"/><path d="M100 96c6 22 28 30 28 52a28 28 0 0 1-56 0c0-20 18-28 28-52z" fill="#ffd27a"/>'],
    coracao: ['Coração', '<path d="M100 178C30 128 10 92 24 58c14-32 56-34 76-2 20-32 62-30 76 2 14 34-6 70-76 120z" fill="#e33b42" stroke="#fff" stroke-width="8"/><path d="M58 62q-16 6-16 26" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>'],
    gg: ['GG', disc('#1f7a4d') + txt('GG', 132, 92)],
    bora: ['Bora!', disc('#e33b42') + txt('BORA!', 124, 60)]
  };
  window.mxFigurinhas = Object.fromEntries(Object.entries(lista).map(([id, [nome, desenho]]) => [id, {nome, url: svg(desenho)}]));
})();
