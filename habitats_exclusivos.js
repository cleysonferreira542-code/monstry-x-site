// MONSTRY X — habitats exclusivos (HAB-281 em diante). Só o Desenvolvedor escolhe estes cenários para os kaijus dele.
// Para criar um novo, é só acrescentar uma linha na lista EXCLUSIVOS abaixo.
(() => {
  if (!window.mxRegisterScene) return;
  const EXCLUSIVOS = [
    // HAB-281: centro maciço de energia e radiação, em um local rochoso cheio de cristais roxos.
    ['HAB-281', 'Núcleo de cristais roxos — centro de energia', '#0a0316', '#3b1472', a =>
      a.glow(600, 400, 640, '#b36bff', .5) + a.glow(600, 396, 330, '#e2baff', .55) +
      a.ridge(300, 120, '#1a0b2e', 110) +
      a.spikes(22, true, '#150a26', 330) +
      a.many(70, () => a.circle(a.rnd(0, 1200), a.rnd(40, 640), a.rnd(1, 3.6), '#e8c8ff', a.rnd(.25, .8))) +
      [[600, 0, 380, 200], [600, 0, 700, 40], [600, 0, 520, 100], [600, 0, 880, 200]].map(([x, y, tx, ty], i) => a.poly([[x - 16, 400], [tx - 28 - i * 4, ty], [tx + 28 + i * 4, ty], [x + 16, 400]], '#d9a8ff', .08)).join('') +
      a.ridge(590, 55, '#1d0d36', 95) +
      a.many(26, i => a.crystal(i * 48 + a.rnd(-14, 14), a.rnd(600, 700), a.rnd(90, i % 5 === 2 ? 340 : 230), i % 3 ? '#8a4ae0' : '#b57cff')) +
      a.crystal(430, 680, 330, '#a35cf2') + a.crystal(770, 685, 360, '#c18aff') + a.crystal(520, 690, 280, '#7a3ad0') + a.crystal(690, 690, 300, '#d3a2ff') +
      a.crystal(600, 700, 470, '#cf9cff') + a.crystal(600, 700, 300, '#f0dcff') +
      a.glow(600, 330, 190, '#ffffff', .75) + a.circle(600, 330, 54, '#fbf0ff', .95) + a.circle(600, 330, 90, '#e0b4ff', .35) +
      a.many(36, () => { const x = a.rnd(120, 1080), y = a.rnd(120, 560); return a.line([[x, y], [x + a.rnd(-26, 26), y - a.rnd(18, 60)]], '#f0d8ff', 2, a.rnd(.3, .8)); })]
  ];
  for (const [id, nome, topo, base, desenho] of EXCLUSIVOS) window.mxRegisterScene(id, [nome, topo, base, desenho]);
  window.MX_HABITATS_EXCLUSIVOS = new Set(EXCLUSIVOS.map(e => e[0]));
})();
