// MONSTRY X — 280 habitats naturais originais (HAB-001 a HAB-280), desenhados em SVG para este site.
// 35 ambientes × 8 condições (hora do dia, clima ou luz). Não mostram personagens nem imagens de filmes.
(() => {
  if (!window.mxRegisterScene) return;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

  // Condições para ambientes de superfície: [nome, céuTopo, céuBase, cor de tinta, força, extras]
  const TERRA = [
    ['amanhecer', '#3b4a78', '#f2b07a', '#ffb98a', .22, {sol: [820, 360, 95, '#ffe6b0']}],
    ['meio-dia', '#2f86d6', '#bfe6ff', '#ffffff', .05, {sol: [900, 120, 70, '#fff6b8']}],
    ['entardecer', '#2a1d4a', '#f0743f', '#ff7a3a', .3, {sol: [300, 400, 120, '#ffd08a']}],
    ['noite', '#04060f', '#1b2a52', '#0a1230', .55, {estrelas: 1}],
    ['tempestade', '#0b0d1f', '#4d5f82', '#1a2236', .5, {chuva: 1, raio: 1}],
    ['neblina', '#7e8c95', '#d7dde0', '#c9d3d8', .5, {nevoa: 1}],
    ['luar', '#060a1c', '#28407a', '#16264f', .4, {estrelas: 1, lua: [260, 150, 62]}],
    ['aurora', '#030914', '#0f3b4a', '#0a2638', .45, {estrelas: 1, aurora: 1}]
  ];
  // Condições para ambientes aquáticos e subterrâneos.
  const AGUA = [
    ['águas claras', '#2b9ac8', '#0d5a85', '#6ad7ff', .12, {raios: 1}],
    ['penumbra', '#0d4a6a', '#051f33', '#0a3550', .35, {raios: 1}],
    ['escuridão total', '#02070e', '#010305', '#000000', .6, {}],
    ['bioluminescência', '#030a18', '#02060e', '#2cf5c8', .18, {bio: 1}],
    ['águas turvas', '#4a5a3a', '#1f2a1c', '#7c8a50', .35, {nevoa: 1}],
    ['luz dourada', '#8a6a2a', '#1c2a3a', '#ffcf6a', .25, {raios: 1}],
    ['frio azulado', '#0a2a5a', '#041428', '#4a8aff', .3, {bio: 0}],
    ['tempestade acima', '#10223a', '#030b16', '#223a5a', .4, {raios: 1, chuva: 1}]
  ];

  // Ambientes de superfície: [nome, 4 cores, desenho]. As cores recebem a tinta da condição.
  const R = (a, c, base, rough, i, step) => a.ridge(base, rough, c[i], step);
  const TERRAS = [
    ['Cordilheira nevada', ['#9fb5c9', '#dfeaf2', '#6f879b', '#f4fafe'], (a, c) => R(a, c, 300, 110, 0, 120) + R(a, c, 400, 70, 1, 90) + R(a, c, 500, 40, 2, 70) + R(a, c, 590, 25, 3, 50)],
    ['Floresta de pinheiros', ['#244636', '#173326', '#0e2219', '#3a6a52'], (a, c) => R(a, c, 330, 80, 3, 100) + a.pines(120, 400, 540, c[0], 130) + a.pines(140, 520, 680, c[1], 170) + a.pines(60, 620, 700, c[2], 230)],
    ['Selva tropical', ['#1d5a3a', '#0f3f2a', '#073021', '#2f8a52'], (a, c) => R(a, c, 300, 90, 3, 110) + R(a, c, 430, 60, 0, 70) + a.pines(90, 520, 660, c[1], 110) + a.palm(120, 690, 340, c[2]) + a.palm(500, 700, 280, c[2]) + a.palm(1050, 700, 330, c[2])],
    ['Deserto de dunas', ['#d9a45a', '#c0833f', '#a56a30', '#efc886'], (a, c) => R(a, c, 400, 60, 3, 220) + R(a, c, 480, 50, 0, 200) + R(a, c, 560, 40, 1, 180) + R(a, c, 630, 20, 2, 160)],
    ['Mesas rochosas', ['#8a4a3a', '#6a3530', '#4a2328', '#b06a4a'], (a, c) => [[60, 250, 300], [420, 110, 390], [820, 280, 260], [1010, 120, 350]].map(([x, w, y]) => a.poly([[x - 30, 520], [x, y], [x + w, y + 12], [x + w + 35, 520]], c[0])).join('') + R(a, c, 520, 15, 1, 90) + R(a, c, 600, 25, 2, 80)],
    ['Vulcão adormecido', ['#3a2a2e', '#251a1d', '#171012', '#6a3a30'], (a, c) => R(a, c, 520, 40, 1, 90) + a.poly([[120, 600], [480, 230], [560, 250], [620, 230], [700, 250], [1090, 600]], c[0]) + a.poly([[480, 230], [560, 250], [620, 230], [700, 250], [640, 330], [540, 330]], c[3]) + R(a, c, 620, 25, 2, 70)],
    ['Geleira azul', ['#a8d8ef', '#6aa8cc', '#3f7aa0', '#e6f7ff'], (a, c) => R(a, c, 380, 80, 3, 100) + a.many(14, i => a.crystal(i * 90 + a.rnd(-20, 20), a.rnd(560, 690), a.rnd(80, 260), c[0])) + R(a, c, 600, 30, 1, 60)],
    ['Pântano de mangue', ['#3a4a2a', '#26331c', '#16200f', '#5a7040'], (a, c) => R(a, c, 400, 40, 0, 90) + a.waves(470, [c[1], c[2], c[1], c[2]]) + a.many(20, i => a.line([[i * 62 + a.rnd(0, 30), 560], [i * 62 + a.rnd(0, 30), 400 + a.rnd(0, 60)], [i * 62 + a.rnd(-30, 50), 330 + a.rnd(0, 50)]], c[2], 10)) + a.pines(50, 520, 680, c[2], 120)],
    ['Savana com acácias', ['#b99448', '#8a6a30', '#4a3a1c', '#d8b86a'], (a, c) => R(a, c, 450, 25, 0, 150) + R(a, c, 550, 20, 1, 120) + [[240, 520], [780, 500], [1020, 540]].map(([x, y]) => a.line([[x, y + 120], [x + 10, y]], c[2], 12) + a.poly([[x - 90, y + 8], [x - 30, y - 28], [x + 60, y - 30], [x + 110, y + 6], [x + 10, y + 18]], c[2])).join('') + R(a, c, 640, 15, 2, 100)],
    ['Colinas e campos', ['#4a8a4a', '#366a3a', '#244a2a', '#6aaa5a'], (a, c) => R(a, c, 380, 50, 3, 160) + R(a, c, 470, 40, 0, 140) + R(a, c, 560, 30, 1, 120) + R(a, c, 640, 20, 2, 100)],
    ['Cidade em ruínas', ['#2a2a36', '#1a1a24', '#0f0f16', '#4a4a5a'], (a, c) => a.many(24, i => { const x = i * 52 + a.rnd(-8, 8), w = a.rnd(36, 70), h = a.rnd(120, 330), y = 600 - h; return a.poly([[x, 680], [x, y + a.rnd(0, 30)], [x + w * .5, y - a.rnd(0, 25)], [x + w, y + a.rnd(0, 60)], [x + w, 680]], i % 2 ? c[0] : c[1]); }) + R(a, c, 640, 18, 2, 60)],
    ['Praia e coqueiros', ['#e8cf94', '#d8b472', '#2a7a6a', '#1a5a56'], (a, c) => a.waves(380, [c[3], c[2], c[3], c[2]]) + a.poly([[0, 560], [400, 520], [800, 530], [1200, 500], [1200, 675], [0, 675]], c[0]) + a.palm(180, 600, 300, '#17402f') + a.palm(1020, 590, 340, '#17402f')],
    ['Penhascos costeiros', ['#5a5f6a', '#3a3f4a', '#242830', '#2a6a8a'], (a, c) => a.waves(440, [c[3], c[3], c[3]]) + a.poly([[0, 675], [0, 200], [240, 260], [380, 420], [440, 675]], c[0]) + a.poly([[1200, 675], [1200, 160], [940, 240], [820, 400], [740, 675]], c[1]) + R(a, c, 630, 15, 2, 60)],
    ['Tundra gelada', ['#c9d6df', '#9fb1bf', '#6f8394', '#eef4f8'], (a, c) => R(a, c, 420, 20, 3, 160) + R(a, c, 500, 25, 0, 140) + R(a, c, 580, 20, 1, 120) + a.pines(30, 480, 600, c[2], 80)],
    ['Cânion vermelho', ['#a8503a', '#7a3a2c', '#4e251e', '#d07a50'], (a, c) => a.poly([[0, 675], [0, 150], [260, 260], [420, 675]], c[0]) + a.poly([[1200, 675], [1200, 130], [900, 250], [740, 675]], c[1]) + a.spikes(8, false, c[2], 220) + R(a, c, 640, 12, 2, 70)],
    ['Campo de cristais', ['#5a3a8a', '#3a2570', '#241550', '#9a6aff'], (a, c) => R(a, c, 500, 30, 1, 80) + a.many(20, i => a.crystal(i * 62 + a.rnd(-20, 20), a.rnd(540, 690), a.rnd(80, i % 6 === 3 ? 360 : 220), i % 2 ? c[3] : '#7ad7ff'))],
    ['Ilha rochosa no mar', ['#4a5a5a', '#2f3b3b', '#1b2424', '#1f6a8a'], (a, c) => a.waves(420, [c[3], c[3], c[3], c[3]]) + a.poly([[330, 560], [470, 330], [560, 380], [680, 260], [820, 400], [920, 560]], c[0]) + a.poly([[470, 330], [560, 380], [520, 560], [440, 560]], c[1]) + R(a, c, 650, 10, 2, 60)],
    ['Lago de montanha', ['#3a6a8a', '#26506a', '#173a50', '#6a8a9a'], (a, c) => R(a, c, 300, 110, 3, 130) + R(a, c, 400, 60, 0, 90) + a.pines(100, 410, 470, c[2], 90) + a.waves(470, [c[0], c[1], c[0], c[1]]) + a.pines(40, 600, 690, c[2], 160)],
    ['Bosque de bambu', ['#4a8a3a', '#2f6a2a', '#1a4a1c', '#8ac85a'], (a, c) => R(a, c, 420, 70, 3, 100) + a.many(40, i => { const x = i * 30 + a.rnd(-5, 12); return a.line([[x, 700], [x + a.rnd(-6, 6), 350], [x + a.rnd(-12, 12), 0]], i % 3 ? c[1] : c[2], a.rnd(7, 13)); }) + R(a, c, 650, 15, 2, 70)],
    ['Floresta de cogumelos gigantes', ['#7a3a6a', '#52264a', '#331830', '#e08ac0'], (a, c) => R(a, c, 520, 30, 1, 90) + a.many(10, i => { const x = i * 125 + a.rnd(0, 50), h = a.rnd(160, 380); return a.line([[x, 690], [x, 690 - h]], '#e8d8c8', 18, .8) + a.poly([[x - 90, 690 - h + 20], [x - 60, 690 - h - 55], [x + 60, 690 - h - 55], [x + 90, 690 - h + 20]], i % 2 ? c[3] : c[0]); })],
    ['Ruínas de templo antigo', ['#6a6a5a', '#4a4a3e', '#2c2c24', '#8a8a74'], (a, c) => R(a, c, 450, 40, 1, 90) + a.many(9, i => { const x = 90 + i * 120, h = a.rnd(150, 300); return a.poly([[x - 20, 640], [x - 20, 640 - h], [x + 20, 640 - h + a.rnd(0, 40)], [x + 20, 640]], c[0]); }) + a.poly([[60, 340], [1140, 340], [1100, 310], [100, 310]], c[1]) + R(a, c, 650, 15, 2, 70)],
    ['Porto industrial', ['#3a4658', '#252e3e', '#151b27', '#8a9ab0'], (a, c) => a.waves(520, [c[0], c[1], c[0]]) + a.many(8, i => a.poly([[i * 150 + 20, 520], [i * 150 + 20, 380 - (i % 3) * 40], [i * 150 + 130, 380 - (i % 3) * 40], [i * 150 + 130, 520]], c[1])) + [200, 620, 980].map(x => a.line([[x, 520], [x, 220], [x + 150, 220], [x + 150, 260]], c[3], 10)).join('') + R(a, c, 640, 10, 2, 60)],
    ['Terraços de arroz', ['#7ab04a', '#548a38', '#356326', '#a8d870'], (a, c) => R(a, c, 300, 100, 1, 130) + a.many(6, i => a.poly([[0, 390 + i * 50], [1200, 360 + i * 50], [1200, 675], [0, 675]], i % 2 ? c[0] : c[1])) + R(a, c, 660, 10, 2, 60)],
    ['Cratera de impacto', ['#4a3f3a', '#322a27', '#1f1a18', '#7a6a5a'], (a, c) => R(a, c, 420, 40, 0, 100) + a.poly([[0, 675], [0, 470], [300, 500], [460, 590], [740, 595], [900, 495], [1200, 470], [1200, 675]], c[1]) + a.many(30, () => a.circle(a.rnd(420, 780), a.rnd(520, 640), a.rnd(3, 14), c[3], .6))],
    ['Banquisa com icebergs', ['#d5ecf7', '#9cc9e0', '#5a9ac0', '#1d5a82'], (a, c) => a.waves(450, [c[3], c[3], c[3]]) + [[200, 160], [560, 230], [920, 180]].map(([x, w], i) => a.poly([[x - w * .5, 520], [x - w * .2, 360 - i * 25], [x + w * .1, 300 + i * 20], [x + w * .5, 520]], c[0]) + a.poly([[x - w * .2, 360 - i * 25], [x + w * .1, 300 + i * 20], [x, 520]], c[3 - 2], .5)).join('')],
    ['Floresta de sequoias', ['#4a2e22', '#352018', '#221410', '#3a6a3a'], (a, c) => R(a, c, 300, 60, 3, 100) + a.many(14, i => { const x = i * 90 + a.rnd(-10, 30), w = a.rnd(28, 60); return a.poly([[x, 700], [x + w * .2, 0], [x + w * .8, 0], [x + w, 700]], i % 2 ? c[0] : c[1]); }) + a.pines(60, 560, 700, c[2], 110)],
    ['Planície de sal', ['#e6e2d8', '#c9c4b6', '#a39e90', '#f8f6ee'], (a, c) => R(a, c, 430, 30, 0, 180) + R(a, c, 520, 20, 3, 150) + a.many(16, () => { const x = a.rnd(0, 1100), y = a.rnd(560, 660); return a.poly([[x, y], [x + 90, y - 5], [x + 130, y + 4], [x + 20, y + 10]], c[2], .5); }) + R(a, c, 640, 10, 1, 90)],
    ['Vale de cachoeiras', ['#3a6a52', '#26503e', '#173a2c', '#cff6ff'], (a, c) => R(a, c, 280, 90, 1, 120) + [[320, 60], [680, 90], [960, 50]].map(([x, w]) => a.poly([[x - w * .3, 290], [x + w * .3, 290], [x + w * .5, 675], [x - w * .5, 675]], c[3], .75)).join('') + a.poly([[0, 675], [0, 250], [200, 330], [340, 675]], c[2]) + a.poly([[1200, 675], [1200, 230], [1000, 320], [860, 675]], c[2])]
  ];
  // Ambientes subaquáticos e subterrâneos.
  const AGUAS = [
    ['Recife de corais', ['#d86a8a', '#e8a04a', '#7a4ac8', '#1d6a8a'], (a, c) => a.ridge(560, 30, c[3], 80) + a.many(26, i => a.crystal(i * 47 + a.rnd(-10, 15), a.rnd(610, 690), a.rnd(60, 190), c[i % 3]))],
    ['Fossa abissal', ['#062435', '#041722', '#020d16', '#a66bff'], (a, c) => a.ridge(520, 80, c[0], 70) + a.spikes(24, false, c[1], 230) + a.glow(600, 610, 260, c[3], .5)],
    ['Floresta de algas', ['#1d6a3a', '#145030', '#0b3a22', '#3aa860'], (a, c) => a.ridge(620, 20, c[2], 70) + a.many(36, i => { const x = i * 34 + a.rnd(-8, 8); return a.line([[x, 690], [x + 28, 560], [x - 20, 440], [x + 30, 320], [x - 10, 190 + a.rnd(0, 60)]], i % 2 ? c[0] : c[3], 10, .85); })],
    ['Caverna submersa', ['#1a2a3a', '#0e1a26', '#070d14', '#6ad7ff'], (a, c) => a.spikes(18, true, c[0], 280) + a.spikes(10, false, c[1], 200) + a.glow(600, 380, 300, c[3], .35)],
    ['Mar aberto profundo', ['#0e5a82', '#08405e', '#052a40', '#8fe8ff'], (a, c) => a.waves(300, [c[0], c[1], c[2], c[2]]) + a.ridge(640, 20, c[2], 90)],
    ['Gruta de cristais subterrânea', ['#26305a', '#171d3e', '#0d1128', '#7ad7ff'], (a, c) => a.spikes(16, true, c[0], 260) + a.many(22, i => a.crystal(i * 56 + a.rnd(-15, 15), a.rnd(600, 700), a.rnd(80, i % 5 === 2 ? 360 : 210), i % 2 ? c[3] : '#c28aff'))],
    ['Rio subterrâneo de lava', ['#3a1810', '#220e0a', '#120706', '#ff7a1a'], (a, c) => a.spikes(16, true, c[1], 260) + a.waves(520, [c[3], '#d8480f', '#8a2a0a']) + a.spikes(5, false, c[2], 230)]
  ];

  // Escurecimento ou clareamento aplicado às cores do ambiente.
  const celeste = (a, ex, fundo) => {
    let o = '';
    if (ex.estrelas) o += a.stars(110, 330);
    if (ex.aurora) o += [0, 1, 2].map(i => a.poly([[0, 120 + i * 40], [300, 60 + i * 30], [620, 150 + i * 20], [900, 70 + i * 35], [1200, 140 + i * 20], [1200, 260 + i * 30], [0, 300 + i * 20]], ['#2cf5a8', '#3ac8ff', '#a06aff'][i], .22)).join('');
    if (ex.sol) o += a.glow(ex.sol[0], ex.sol[1], ex.sol[2] * 3.2, ex.sol[3], .55) + a.circle(ex.sol[0], ex.sol[1], ex.sol[2], ex.sol[3]);
    if (ex.lua) o += a.glow(ex.lua[0], ex.lua[1], ex.lua[2] * 3, '#cfe0ff', .35) + a.circle(ex.lua[0], ex.lua[1], ex.lua[2], '#f1f4ff', .95);
    if (ex.raio) o += a.bolt(300, '#ffe680') + a.bolt(870, '#d8e8ff');
    if (ex.raios) o += [180, 520, 860].map(x => a.poly([[x, 0], [x + 60, 0], [x + 230, 675], [x - 60, 675]], '#fff', .07)).join('');
    if (ex.bio) o += a.many(120, () => a.circle(a.rnd(0, 1200), a.rnd(0, 675), a.rnd(1, 4.5), '#2cf5c8', a.rnd(.25, .85)));
    return o;
  };
  const clima = (a, ex) => {
    let o = '';
    if (ex.nevoa) o += a.many(14, () => a.circle(a.rnd(0, 1200), a.rnd(250, 640), a.rnd(90, 220), '#e8eef0', .16));
    if (ex.chuva) o += a.rain(220, '#bfd8ff');
    return o;
  };

  let n = 0;
  const registra = (lista, cond) => lista.forEach(([nome, cores, desenho]) => cond.forEach(([cn, top, base, tinta, forca, ex]) => {
    n += 1;
    const id = 'HAB-' + String(n).padStart(3, '0');
    window.mxRegisterScene(id, [`${nome} — ${cn}`, top, base, a => {
      const cs = cores.map(c => mix(c, tinta, forca));
      return celeste(a, ex) + desenho(a, cs) + clima(a, ex);
    }]);
  }));
  registra(TERRAS, TERRA);
  registra(AGUAS, AGUA);
  window.MX_HABITATS_TOTAL = n;
})();
