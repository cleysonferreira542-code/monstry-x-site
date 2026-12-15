// MONSTRY X — rugidos originais: cada criatura tem o seu, criado no próprio navegador (não são os dos filmes).
(() => {
  // Sorteio sempre igual para o mesmo monstro.
  const sorteio = texto => { let a = 2166136261; for (const c of texto) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return () => { a = Math.imul(a ^ (a >>> 15), 2246822507); a = Math.imul(a ^ (a >>> 13), 3266489909); return ((a ^= a >>> 16) >>> 0) / 4294967296; }; };
  // Cada rugido é feito de "gritos". f = tom (começo, auge, fim) • d = segundos • r = aspereza • n = ar/chiado
  // trina = tremido [vezes por segundo, força] • metal = anel metálico (Hz) • grave = reforço subgrave • pausa = silêncio depois
  const G = (f, d, mais) => ({f, d, onda: 'sawtooth', form: [600, 1500], r: [42, 0.22], n: 0.3, trina: null, metal: 0, grave: 0, pausa: 0.08, ...mais});
  // Inspirados no jeito de cada um nos filmes, mas criados do zero.
  const ESTILOS = {
    // O grito clássico: um guincho arranhado que sobe e depois um mugido que desce.
    godzilla: {eco: 0.3, gritos: [G([260, 640, 520], 0.95, {form: [900, 2100], r: [72, 0.3], n: 0.55}), G([380, 300, 85], 1.7, {form: [480, 1100], r: [34, 0.24], n: 0.3, grave: 0.35})]},
    // MonsterVerse: mais grave, comprido e pesado.
    titan: {eco: 0.42, gritos: [G([150, 470, 390], 0.9, {form: [700, 1700], r: [58, 0.3], n: 0.6, grave: 0.4, pausa: 0.04}), G([300, 230, 55], 2.6, {form: [350, 850], r: [27, 0.3], n: 0.45, grave: 0.7})]},
    filhote: {eco: 0.15, gritos: [G([420, 760, 600], 0.45, {form: [1100, 2400], r: [50, 0.2]}), G([560, 640, 300], 0.6, {form: [900, 2000]})]},
    kong: {eco: 0.3, batidas: 8, gritos: [G([85, 190, 140], 0.7, {form: [420, 950], r: [31, 0.35], n: 0.9, grave: 0.5, pausa: 0.05}), G([170, 150, 60], 1.3, {form: [380, 820], r: [26, 0.4], n: 0.85, grave: 0.5})]},
    // Gargalhada aguda das três cabeças.
    ghidorah: {eco: 0.35, vozes: [1, 1.19, 1.5], gritos: [G([820, 1150, 900], 0.8, {onda: 'square', form: [1400, 2900], r: [19, 0.08], n: 0.08, trina: [15, 0.3]}), G([950, 1300, 780], 0.7, {onda: 'square', form: [1500, 3100], n: 0.08, trina: [18, 0.34]}), G([760, 980, 420], 1.1, {onda: 'square', form: [1100, 2500], n: 0.15, trina: [12, 0.28], grave: 0.2})]},
    rodan: {eco: 0.28, gritos: [G([700, 1450, 1150], 0.55, {form: [1700, 3300], r: [85, 0.2], n: 0.4}), G([900, 1350, 520], 1.15, {form: [1500, 3000], r: [62, 0.24], n: 0.4})]},
    mothra: {eco: 0.38, gritos: [G([950, 1750, 1500], 0.38, {onda: 'triangle', form: [1900, 3700], r: [18, 0.05], n: 0.03, trina: [28, 0.09]}), G([1100, 1900, 1400], 0.38, {onda: 'triangle', form: [1900, 3700], n: 0.03, trina: [28, 0.09]}), G([900, 2100, 1000], 0.9, {onda: 'triangle', form: [1900, 3700], n: 0.04, trina: [22, 0.12]})]},
    anguirus: {eco: 0.2, gritos: [G([260, 720, 430], 0.5, {form: [850, 1900], r: [76, 0.34], n: 0.5}), G([340, 800, 210], 0.95, {form: [800, 1700], r: [68, 0.36], n: 0.5})]},
    mecha: {eco: 0.3, gritos: [G([340, 880, 820], 0.7, {onda: 'square', form: [1200, 2700], r: [110, 0.14], n: 0.2, metal: 437}), G([760, 640, 180], 1.3, {onda: 'square', form: [900, 2200], r: [95, 0.18], n: 0.25, metal: 263, grave: 0.3})]},
    gigan: {eco: 0.22, gritos: [G([900, 1600, 1500], 0.35, {onda: 'square', form: [2000, 3600], metal: 870, n: 0.3}), G([900, 1600, 1500], 0.35, {onda: 'square', form: [2000, 3600], metal: 870, n: 0.3}), G([1300, 1100, 500], 0.8, {onda: 'square', form: [1600, 3100], metal: 610, n: 0.3})]},
    // Estalos ressonantes dos MUTOs.
    muto: {eco: 0.4, gritos: [G([190, 240, 170], 0.9, {form: [500, 2400], r: [44, 0.2], trina: [21, 0.55], n: 0.25, grave: 0.3, pausa: 0.25}), G([150, 420, 90], 1.4, {form: [600, 2000], trina: [13, 0.4], n: 0.35, grave: 0.45})]},
    lama: {eco: 0.3, gritos: [G([80, 140, 100], 1.2, {form: [260, 700], r: [12, 0.5], n: 0.5, trina: [8, 0.45], grave: 0.4}), G([120, 160, 55], 1.4, {form: [240, 620], trina: [6, 0.5], n: 0.55, grave: 0.4})]},
    rasteiro: {eco: 0.22, gritos: [G([420, 1250, 1100], 0.5, {form: [1800, 3500], r: [97, 0.25], n: 1.1}), G([900, 700, 160], 1.1, {form: [900, 2600], r: [64, 0.3], n: 0.9})]},
  };
  const TIPOS = {
    Marinho: [85, 2.4, 2.6, 38, 0.35, [320, 900]], Terrestre: [110, 1.9, 1.8, 55, 0.45, [450, 1200]], Voador: [520, 2.1, 1.5, 24, 0.25, [1500, 3200]],
    Misto: [140, 2.2, 2.1, 46, 0.4, [520, 1500]], 'Cósmico': [300, 2.8, 2.2, 13, 0.15, [900, 2600]], 'Nanotecnológico': [180, 3, 1.8, 92, 0.2, [1100, 2400]],
  };
  const MONSTERVERSE = ['MX-001', 'MX-080'];
  function estilo(item) {
    const nome = item.name.toLowerCase();
    if (/mecha-king/.test(nome)) return {...ESTILOS.ghidorah, gritos: ESTILOS.ghidorah.gritos.map(g => ({...g, metal: 330}))};
    if (/mecha|kiryu|moguera|mogera|jet jaguar/.test(nome)) return ESTILOS.mecha;
    if (/gigan/.test(nome)) return ESTILOS.gigan;
    if (/ghidorah/.test(nome)) return ESTILOS.ghidorah;
    if (/rodan/.test(nome)) return ESTILOS.rodan;
    if (/mothra|battra/.test(nome)) return ESTILOS.mothra;
    if (/kong/.test(nome)) return ESTILOS.kong;
    if (/anguirus/.test(nome)) return ESTILOS.anguirus;
    if (/muto/.test(nome)) return ESTILOS.muto;
    if (/hedorah/.test(nome)) return ESTILOS.lama;
    if (/skullcrawler|warbat/.test(nome)) return ESTILOS.rasteiro;
    if (/minilla|junior|godzooky/.test(nome)) return ESTILOS.filhote;
    if (MONSTERVERSE.includes(item.id) || /minus|shin|earth/.test(nome)) return ESTILOS.titan;
    if (/godzilla|zilla/.test(nome)) return ESTILOS.godzilla;
    const [base, sobe, d, r, n, form] = TIPOS[item.type] || TIPOS.Misto;
    return {eco: 0.25, gritos: [G([base, base * sobe, base * 0.7], d, {form, r: [r, 0.28], n, onda: /Cósmico|Nano/.test(item.type) ? 'square' : 'sawtooth'})]};
  }
  // Pequena variação para dois monstros nunca soarem iguais.
  function receita(item) {
    const sorte = sorteio(`${item.id}|${item.name}`), molde = estilo(item), tom = 0.88 + sorte() * 0.24, tempo = 0.92 + sorte() * 0.16;
    return {eco: molde.eco, batidas: molde.batidas || 0, vozes: molde.vozes || [1, 1.012 + sorte() * 0.02],
      gritos: molde.gritos.map(g => ({...g, f: g.f.map(v => v * tom), d: g.d * tempo, r: [g.r[0] * (0.85 + sorte() * 0.3), g.r[1]]}))};
  }
  function distorcao(ctx) {
    const node = ctx.createWaveShaper(), curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i += 1) { const x = i / 512 - 1; curve[i] = Math.tanh(3.2 * x); }
    node.curve = curve; return node;
  }
  async function desenha(item) {
    const p = receita(item), sorte = sorteio(`${item.name}|ruido`), rate = 44100;
    const cauda = 1.1, total = p.batidas * 0.1 + p.gritos.reduce((soma, g) => soma + g.d + g.pausa, 0) + cauda;
    const ctx = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, Math.ceil(rate * total), rate);
    const saida = ctx.createDynamicsCompressor(); saida.connect(ctx.destination);
    // Eco de cidade/caverna, como no cinema.
    const resposta = ctx.createBuffer(1, Math.ceil(rate * cauda), rate), r = resposta.getChannelData(0);
    for (let i = 0; i < r.length; i += 1) r[i] = (sorte() * 2 - 1) * (1 - i / r.length) ** 3;
    const eco = ctx.createConvolver(), molhado = ctx.createGain(); eco.buffer = resposta; molhado.gain.value = p.eco; eco.connect(molhado); molhado.connect(saida);
    const mistura = ctx.createGain(); mistura.connect(saida); mistura.connect(eco);
    const noise = ctx.createBuffer(1, rate * 2, rate), data = noise.getChannelData(0); for (let i = 0; i < data.length; i += 1) data[i] = sorte() * 2 - 1;
    const oscila = (type, freq, ganho, alvo, de, ate) => { const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = type; osc.frequency.value = freq; g.gain.value = ganho; osc.connect(g); g.connect(alvo); osc.start(de); osc.stop(ate); };
    const curva = (param, f, de, d) => {
      param.setValueAtTime(f[0], de); param.exponentialRampToValueAtTime(f[1], de + d * 0.3);
      param.exponentialRampToValueAtTime(f[1] * 0.86 + f[2] * 0.14, de + d * 0.6); param.exponentialRampToValueAtTime(f[2], de + d);
    };
    let t = 0.02;
    for (let i = 0; i < p.batidas; i += 1, t += 0.1) { // batidas no peito
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.frequency.setValueAtTime(140, t); osc.frequency.exponentialRampToValueAtTime(48, t + 0.085);
      gain.gain.setValueAtTime(0.9, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
      osc.connect(gain); gain.connect(mistura); osc.start(t); osc.stop(t + 0.1);
    }
    for (const g of p.gritos) {
      const fim = t + g.d, env = ctx.createGain();
      env.gain.setValueAtTime(0.001, t); env.gain.exponentialRampToValueAtTime(0.75, t + g.d * 0.09);
      env.gain.setValueAtTime(0.75, t + g.d * 0.68); env.gain.exponentialRampToValueAtTime(0.001, fim);
      env.connect(mistura);
      let entrada = env;
      if (g.metal) { const anel = ctx.createGain(); anel.gain.value = 0.35; oscila('sine', g.metal, 0.8, anel.gain, t, fim); anel.connect(env); entrada = anel; }
      const sujo = distorcao(ctx);
      for (const freq of g.form) { const filtro = ctx.createBiquadFilter(); filtro.type = 'bandpass'; filtro.frequency.value = freq; filtro.Q.value = 1.3; sujo.connect(filtro); filtro.connect(entrada); }
      const corpo = ctx.createGain(); corpo.gain.value = 0.3; sujo.connect(corpo); corpo.connect(entrada);
      for (const voz of p.vozes) {
        const osc = ctx.createOscillator(), peso = ctx.createGain(); osc.type = g.onda; peso.gain.value = 1 / p.vozes.length;
        curva(osc.frequency, g.f.map(v => v * voz), t, g.d);
        oscila('sawtooth', g.r[0], g.f[1] * g.r[1], osc.frequency, t, fim);
        if (g.trina) oscila('square', g.trina[0], g.f[1] * g.trina[1], osc.frequency, t, fim);
        osc.connect(peso); peso.connect(sujo); osc.start(t); osc.stop(fim);
      }
      if (g.grave) { const osc = ctx.createOscillator(), forca = ctx.createGain(); curva(osc.frequency, g.f.map(v => Math.max(30, v / 3)), t, g.d); forca.gain.value = g.grave; osc.connect(forca); forca.connect(env); osc.start(t); osc.stop(fim); }
      const ar = ctx.createBufferSource(), volumeAr = ctx.createGain(); ar.buffer = noise; ar.loop = true; volumeAr.gain.value = g.n;
      ar.connect(volumeAr); volumeAr.connect(sujo); ar.start(t); ar.stop(fim);
      t = fim + g.pausa;
    }
    const buffer = await ctx.startRendering();
    const som = buffer.getChannelData(0); let pico = 0; for (const v of som) pico = Math.max(pico, Math.abs(v));
    if (pico > 0) for (let i = 0; i < som.length; i += 1) som[i] *= 0.85 / pico;
    return buffer;
  }

  let ctx = null, atual = null, pedido = 0;
  const prontos = new Map();
  const achar = id => typeof creatures === 'object' ? Object.values(creatures).flat().find(c => c.id === id) : null;
  function calar() { pedido += 1; try { atual?.stop(); } catch { /* já parou */ } atual = null; window.mxSilenciar?.(0); }
  async function rugir(id) {
    const item = achar(id);
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!item || !Audio) return false;
    calar(); const vez = pedido;
    ctx = ctx || new Audio(); if (ctx.state === 'suspended') await ctx.resume();
    if (!prontos.has(id)) prontos.set(id, await desenha(item));
    if (vez !== pedido) return false;
    const buffer = prontos.get(id);
    atual = ctx.createBufferSource(); atual.buffer = buffer; atual.connect(ctx.destination); atual.start();
    window.mxSilenciar?.(buffer.duration + 0.3);
    return true;
  }
  window.mxRugir = rugir;
  window.mxRugidoAudio = async id => desenha(achar(id)); // usado nos testes

  const button = (text, className, id) => { const node = document.createElement('button'); node.type = 'button'; node.textContent = text; node.className = className; node.addEventListener('click', event => { event.stopPropagation(); rugir(id); }); return node; };
  const grid = document.getElementById('catalogGrid');
  function marca() {
    grid?.querySelectorAll('.creature-card').forEach(card => {
      if (card.querySelector('.roar-card')) return;
      const id = card.querySelector('[data-creature]')?.dataset.creature;
      if (id) card.querySelector('.creature-art').append(button('🔊 Rugido', 'roar-card', id));
    });
  }
  if (grid) { new MutationObserver(marca).observe(grid, {childList: true}); marca(); }
  const nome = document.getElementById('detailName');
  if (nome) new MutationObserver(() => {
    document.getElementById('roarButton')?.remove(); calar();
    const id = document.getElementById('detailRecord').textContent.match(/REGISTRO\s+(\S+)/)?.[1];
    if (!achar(id)) return;
    const node = button('🔊 Ouvir rugido', 'chip roar-button', id); node.id = 'roarButton';
    document.getElementById('detailOrigin').after(node);
  }).observe(nome, {childList: true});
  document.querySelectorAll('[data-close-modal]').forEach(node => node.addEventListener('click', calar));
})();
