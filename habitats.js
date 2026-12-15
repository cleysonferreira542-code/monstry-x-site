// MONSTRY X — artes originais de habitat (desenhadas em SVG para este site; não mostram personagens).
(() => {
  const W = 1200, H = 675;
  function make(seed, spec) {
    let s = seed;
    const rnd = (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (s / 2147483647) * (b - a); };
    const n = v => Math.round(v);
    const poly = (points, fill, op = 1) => `<polygon points="${points.map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="${fill}" opacity="${op}"/>`;
    const circle = (x, y, r, fill, op = 1) => `<circle cx="${n(x)}" cy="${n(y)}" r="${Math.round(r * 10) / 10}" fill="${fill}" opacity="${op}"/>`;
    const line = (points, color, width, op = 1) => `<polyline points="${points.map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" opacity="${op}"/>`;
    const ridge = (base, rough, fill, step = 60, op = 1) => {
      const pts = [[0, H]];
      for (let x = 0; x <= W + step; x += step) pts.push([x, base + rnd(-rough, rough)]);
      pts.push([W, H]); return poly(pts, fill, op);
    };
    const glow = (x, y, r, color, op = .9) => `<radialGradient id="g${n(x)}_${n(y)}"><stop offset="0" stop-color="${color}" stop-opacity="${op}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient><circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="url(#g${n(x)}_${n(y)})"/>`;
    const many = (count, fn) => Array.from({length: count}, (_, i) => fn(i)).join('');
    const stars = (count, maxY) => many(count, () => circle(rnd(0, W), rnd(0, maxY), rnd(.6, 2.2), '#fff', rnd(.3, .9)));
    const rain = (count, color) => many(count, () => { const x = rnd(0, W), y = rnd(0, H); return line([[x, y], [x - 9, y + 34]], color, 1.5, .25); });
    const bolt = (x, color) => { const pts = [[x, 0]]; let cx = x; for (let y = 60; y < 420; y += rnd(40, 70)) { cx += rnd(-55, 55); pts.push([cx, y]); } return line(pts, color, 12, .18) + line(pts, color, 3, .9); };
    const waves = (top, colors) => colors.map((c, i) => {
      const y = top + i * ((H - top) / colors.length), pts = [[0, H]];
      for (let x = 0; x <= W; x += 40) pts.push([x, y + Math.sin(x / 70 + i * 2) * (8 + i * 6) + rnd(-5, 5)]);
      pts.push([W, H]); return poly(pts, c);
    }).join('');
    const pines = (count, y0, y1, color, size) => many(count, () => { const x = rnd(0, W), y = rnd(y0, y1), h = rnd(size * .6, size); return poly([[x - h * .22, y], [x, y - h], [x + h * .22, y]], color); });
    const palm = (x, y, h, color) => line([[x, y], [x + h * .08, y - h * .55], [x + h * .2, y - h]], color, h * .05) +
      [[-.45, .12], [-.3, -.2], [.05, -.3], [.38, -.16], [.48, .14]].map(([dx, dy]) => line([[x + h * .2, y - h], [x + h * (.2 + dx * .5), y - h + h * (dy * .6 - .06)], [x + h * (.2 + dx), y - h + h * (dy * .5 + .1)]], color, h * .035)).join('');
    const spikes = (count, fromTop, color, len) => many(count, i => { const x = (i + rnd(0, 1)) * W / count, l = rnd(len * .3, len), w = rnd(18, 55); return fromTop ? poly([[x - w, 0], [x + w, 0], [x + rnd(-8, 8), l]], color) : poly([[x - w, H], [x + w, H], [x + rnd(-8, 8), H - l]], color); });
    const crystal = (x, y, h, color) => { const w = h * .17, t = rnd(-.25, .25) * h; return poly([[x - w, y], [x - w + t * .8, y - h * .8], [x + t, y - h], [x + w + t * .8, y - h * .78], [x + w, y]], color, .85) + poly([[x, y], [x + t, y - h], [x + w + t * .8, y - h * .78], [x + w, y]], '#fff', .16); };

    const api = {W, H, rnd, n, poly, circle, line, ridge, glow, many, stars, rain, bolt, waves, pines, palm, spikes, crystal};
    const [top, bottom, draw] = spec;
    const body = draw(api);
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient><rect width="${W}" height="${H}" fill="url(#sky)"/>${body}</svg>`);
  }

  const scenes = {
    'MX-001': ['Oceano profundo em noite de tempestade', '#07111f', '#14506b', a => a.glow(600, 430, 380, '#35d6ff', .55) + a.bolt(250, '#bfe9ff') + a.waves(400, ['#0f4a63', '#0b364b', '#072536', '#041723']) + a.rain(150, '#bfe9ff')],
    'MX-002': ['Selva de uma ilha isolada ao entardecer', '#31204a', '#f0914a', a => a.circle(850, 300, 110, '#ffd58a') + a.ridge(330, 90, '#5a3a55', 110) + a.ridge(430, 60, '#2f3f3b', 70) + a.ridge(540, 30, '#14281f', 40) + a.pines(90, 500, 640, '#0e1f18', 90) + a.palm(130, 690, 330, '#07110d') + a.palm(1050, 700, 280, '#07110d')],
    'MX-003': ['Floresta sagrada com cachoeira', '#0c2238', '#5fb6a8', a => a.glow(600, 180, 330, '#ffe9a8') + a.ridge(260, 70, '#285b63', 90) + a.poly([[555, 270], [645, 270], [690, 675], [510, 675]], '#cff6ff', .75) + a.poly([[0, 675], [0, 210], [210, 300], [430, 330], [520, 675]], '#123a33') + a.poly([[1200, 675], [1200, 180], [990, 320], [760, 340], [680, 675]], '#0e3029') + a.many(120, () => a.circle(a.rnd(0, 1200), a.rnd(150, 650), a.rnd(1.5, 4), '#ffe9a8', a.rnd(.3, 1)))],
    'MX-004': ['Ilha vulcânica em erupção', '#1a0b10', '#a2391f', a => a.glow(600, 190, 330, '#ffb347') + a.many(26, () => a.circle(a.rnd(480, 740), a.rnd(20, 180), a.rnd(30, 85), '#2a1c20', .7)) + a.poly([[150, 560], [520, 210], [565, 235], [610, 200], [690, 218], [1060, 560]], '#241114') + a.line([[570, 232], [560, 330], [500, 420], [470, 560]], '#ff7a1a', 14) + a.line([[640, 215], [670, 320], [760, 430], [790, 560]], '#ffae34', 10) + a.waves(540, ['#3a1418', '#1e0b10']) + a.many(90, () => a.circle(a.rnd(250, 950), a.rnd(30, 500), a.rnd(1, 4), '#ffb347', a.rnd(.4, 1)))],
    'MX-005': ['Antártida sob tempestade elétrica', '#0b0d1f', '#56709a', a => a.bolt(330, '#ffd84a') + a.bolt(610, '#ffe680') + a.bolt(900, '#ffd84a') + a.ridge(420, 90, '#8fb0d0', 80) + a.ridge(500, 55, '#c3daec', 60) + a.ridge(590, 30, '#eaf5fb', 50) + a.rain(220, '#fff')],
    'MX-006': ['Cavernas e ravinas cheias de ossos', '#141a14', '#3f4a2e', a => a.glow(600, 380, 420, '#b9c77a', .5) + a.spikes(16, true, '#10150f', 230) + a.ridge(500, 40, '#232a1c', 70) + a.line([[250, 588], [420, 560], [600, 552], [780, 562], [930, 590]], '#d8d2b8', 16, .85) + a.many(8, i => { const x = 330 + i * 75, h = 150 - Math.abs(i - 3) * 20; return a.line([[x, 562], [x - 38, 562 - h * .55], [x - 30, 562 - h * .9], [x, 562 - h], [x + 24, 562 - h * .92]], '#d8d2b8', 9, .85); }) + a.ridge(590, 30, '#0d100b', 50)],
    'MX-007': ['Cratera radioativa', '#0d0f14', '#5a4a2a', a => a.stars(60, 250) + a.glow(600, 470, 360, '#ff4d2e', .8) + a.ridge(400, 50, '#2b2620', 80) + a.poly([[0, 675], [0, 430], [300, 470], [480, 560], [720, 565], [900, 465], [1200, 420], [1200, 675]], '#171310') + a.many(60, () => a.circle(a.rnd(420, 780), a.rnd(250, 560), a.rnd(1.5, 4), '#ff8a4a', a.rnd(.3, 1)))],
    'MX-008': ['Montanhas cobertas de floresta e neblina', '#1d2b3a', '#9bb7a6', a => a.circle(260, 170, 55, '#f3f1d8', .9) + a.ridge(280, 100, '#63808a', 130) + a.ridge(400, 70, '#40604f', 100) + a.pines(110, 420, 520, '#2c4a39', 70) + a.ridge(530, 40, '#1d3327', 70) + a.pines(110, 540, 690, '#0f2118', 110)],
    'MX-009': ['Deserto de mesas rochosas', '#2b2350', '#e8a45c', a => a.circle(600, 390, 130, '#ffe0a0') + [[60, 250, 300], [420, 110, 390], [820, 280, 260], [1010, 120, 350]].map(([x, w, y]) => a.poly([[x - 30, 500], [x, y], [x + w, y + 12], [x + w + 35, 500]], '#7a3b35')).join('') + a.ridge(500, 15, '#5a2b2a', 90) + a.ridge(580, 25, '#35191c', 80)],
    'MX-010': ['Fossa marinha profunda', '#0b4a66', '#020a14', a => [220, 560, 900].map(x => a.poly([[x, 0], [x + 70, 0], [x + 220, 675], [x - 60, 675]], '#8ff0ff', .07)).join('') + a.ridge(520, 80, '#062435', 70) + a.spikes(26, false, '#041722', 220) + a.many(110, () => a.circle(a.rnd(0, 1200), a.rnd(0, 650), a.rnd(1, 5), '#9ff5ff', a.rnd(.15, .7))) + a.glow(600, 610, 260, '#a66bff', .6)],
    'MX-011': ['Cavernas de lava na Terra Oca', '#120608', '#6e1a10', a => a.glow(600, 520, 480, '#ff6a1a') + a.spikes(18, true, '#1c0a0b', 280) + a.ridge(470, 60, '#2a0f0e', 80) + a.waves(560, ['#ff6a1a', '#c93a10', '#7a1a0c']) + a.spikes(5, false, '#150708', 250)],
    'MX-012': ['Caverna de gelo e cristais', '#061428', '#3d7ea8', a => a.glow(600, 330, 420, '#d8f6ff') + a.spikes(20, true, '#a9d8ef', 240) + a.many(22, i => a.crystal(i * 56 + a.rnd(-15, 15), a.rnd(600, 700), a.rnd(90, i % 7 === 0 ? 340 : 200), '#8fd4f5')) + a.many(90, () => a.circle(a.rnd(0, 1200), a.rnd(0, 675), a.rnd(1, 3.5), '#fff', a.rnd(.3, .9)))],
    'MX-013': ['Arredores de Munique ao pé dos Alpes', '#16223f', '#c57f6a', a => a.circle(930, 140, 48, '#fdf3d0') + a.ridge(280, 110, '#7d86a6', 140) + a.ridge(420, 45, '#3d4a4a', 130) + a.many(34, i => { const x = i * 36 + a.rnd(-5, 5), h = a.rnd(35, 80); return a.poly([[x, 600], [x, 600 - h], [x + 16, 600 - h - 25], [x + 32, 600 - h], [x + 32, 600]], '#171b26') + a.circle(x + 16, 600 - h + 15, 4, '#ffd36a', .9); }) + a.poly([[560, 600], [560, 420], [577, 370], [594, 420], [594, 600]], '#11141d') + a.ridge(595, 8, '#0d1016', 90)],
    'MX-014': ['Cristais no espaço', '#05040f', '#2a1150', a => a.stars(220, 675) + a.glow(350, 250, 300, '#7b3ff2', .55) + a.glow(900, 420, 280, '#2fd0ff', .4) + a.circle(930, 190, 90, '#3c2a6e') + a.circle(905, 170, 70, '#56409a', .6) + a.ridge(560, 45, '#140d28', 90) + a.many(16, i => a.crystal(i * 80 + a.rnd(-20, 20), a.rnd(610, 690), a.rnd(100, i % 5 === 2 ? 380 : 230), '#8a6bff'))],
    'NO-001': ['Planície de rocha e lava', '#190d0a', '#7a2c14', a => a.glow(600, 400, 400, '#ff7a2a') + a.ridge(390, 70, '#2c1a16', 70) + a.ridge(500, 30, '#1b100e', 60) + a.many(9, () => { let x = a.rnd(0, 1100), y = a.rnd(520, 650); return a.line([[x, y], [x + 50, y + a.rnd(-25, 25)], [x + 110, y + a.rnd(-25, 25)], [x + 170, y + a.rnd(-25, 25)]], '#ff8a1f', 7); }) + a.spikes(9, false, '#0f0807', 190)],
    'NO-002': ['Campo de cristais', '#101a3a', '#7a4f9e', a => a.stars(80, 300) + a.glow(600, 420, 420, '#ff9be8', .55) + a.ridge(500, 35, '#2a1f45', 80) + a.many(20, i => a.crystal(i * 63 + a.rnd(-20, 20), a.rnd(540, 690), a.rnd(80, i % 6 === 3 ? 350 : 220), i % 2 ? '#ff7ad9' : '#7ad7ff'))],
    'NO-003': ['Ilha tropical em dia claro', '#3a9bd8', '#cdefff', a => a.circle(970, 130, 70, '#fff3a6') + [[180, 130], [500, 90], [760, 190]].map(([x, y]) => [0, 55, 105].map((d, i) => a.circle(x + d, y - (i === 1 ? 20 : 0), 45, '#fff', .9)).join('')).join('') + a.waves(430, ['#2f9fb8', '#1f87a6', '#166e90']) + a.poly([[250, 560], [420, 470], [640, 430], [840, 480], [980, 560]], '#f1d28b') + a.palm(520, 470, 230, '#1f5c3a') + a.palm(720, 480, 180, '#2a7a48')]
  };

  // Cenários de cidade.
  const predios = (a, base, color, janela, alto) => a.many(26, i => { const x = i * 48 + a.rnd(-10, 10), w = a.rnd(34, 62), h = a.rnd(alto * .35, alto), y = base - h;
    return a.poly([[x, 675], [x, y], [x + w, y], [x + w, 675]], color) + a.many(7, () => a.circle(x + a.rnd(6, w - 6), y + a.rnd(10, h - 5), 2.2, janela, a.rnd(.3, .9))); });
  scenes['CID-FOGO'] = ['Cidade em chamas', '#14070a', '#b8361c', a => a.glow(600, 520, 520, '#ff7a2a') + a.many(22, () => a.circle(a.rnd(0, 1200), a.rnd(40, 320), a.rnd(40, 110), '#1c0d10', .45)) + predios(a, 560, '#2a1114', '#ffb347', 300) + predios(a, 690, '#120709', '#ff7a2a', 260) + a.many(70, () => a.circle(a.rnd(0, 1200), a.rnd(150, 650), a.rnd(1, 3.5), '#ffd27a', a.rnd(.4, 1)))];
  scenes['CID-NOITE'] = ['Metrópole à noite com holofotes', '#05070f', '#24305a', a => a.stars(70, 260) + [[180, 420], [520, 250], [840, 1010], [1080, 760]].map(([x, t]) => a.poly([[x - 14, 560], [t - 70, 0], [t + 70, 0], [x + 14, 560]], '#cfe2ff', .1)).join('') + predios(a, 570, '#111a30', '#ffe9a8', 280) + predios(a, 690, '#070b16', '#8fd4ff', 230)];
  scenes['CID-DIA'] = ['Cidade ao amanhecer', '#3b4a78', '#f2b07a', a => a.circle(820, 330, 110, '#ffe6b0') + a.ridge(430, 40, '#8c7590', 90) + predios(a, 590, '#4a4160', '#ffe0b0', 260) + predios(a, 700, '#221f33', '#ffd58a', 210)];

  const cache = {};
  const alias = {};
  window.mxRegisterScene = (id, scene) => { scenes[id] = scene; };
  window.mxSceneTitle = id => scenes[id] ? scenes[id][0] : null;
  window.mxSceneIds = () => Object.keys(scenes);
  window.mxSetScene = (id, scene, variant) => { alias[id] = [scene, variant || 0]; };
  window.mxArt = key => {
    const [id, variant] = alias[key] || [key, 0];
    const scene = scenes[id];
    if (!scene) return null;
    const nome = `${id}:${variant}`;
    if (!cache[nome]) cache[nome] = make(1000 + Object.keys(scenes).indexOf(id) * 7919 + variant * 131, scene.slice(1));
    return {url: cache[nome], title: scene[0]};
  };
})();
