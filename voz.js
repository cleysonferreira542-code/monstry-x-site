'use strict';
/* CORTEX - fala com voz clonada: prepara a gravação, lê o texto em português e toca frase por frase */
const Voz = (() => {
  let w = null, n = 0, pronto = null, ctx = null, tocando = [], vez = 0, situacao = { fase: '' }, fila = Promise.resolve(), ritmo = 0; const espera = new Map(), falas = new Map(), forte = () => loc.le('voz-forte') === '1';
  const NUC = Math.max(1, Math.min(4, Math.floor((navigator.hardwareConcurrency || 2) / 2)));
  const conta = o => { situacao = o; motorTela(); };
  const pede = (f, d, tr) => new Promise((ok, x) => { espera.set(++n, [ok, x]); w.postMessage({ id: n, f, d }, tr || []); });
  function fecha(m = 'A voz foi desligada.') { w?.terminate(); w = null; pronto = null; for (const [, x] of espera.values()) x(new Error(m)); espera.clear(); largaTudo(true); fila = Promise.resolve(); conta({ fase: '' }); }
  async function abre() {
    return pronto ??= (async () => {
      w = new Worker('voz-motor.js', { type: 'module' }); w.onerror = e => { e.preventDefault(); fecha('O programa de voz não abriu.'); };
      w.onmessage = ({ data: m }) => { if (m.t === 'passo') return conta({ fase: m.cache ? 'abrindo' : 'baixando', pct: m.pct }); const e = espera.get(m.id); espera.delete(m.id); if (e) m.erro ? e[1](new Error(m.erro)) : e[0](m.r); };
      conta({ fase: 'abrindo' }); await pede('abre', { base: new URL('.', location.href).href.split('#')[0], modelo: Voz.modelo, nucleos: NUC, forte: forte() }); loc.poe('baixou-voz' + (forte() ? '2' : ''), '1'); conta({ fase: '' });
    })().catch(e => { fecha(); throw e; });
  }
  // o melhor pedaço da gravação: até 24 segundos, começando e terminando perto de uma pausa, com mais fala dentro
  async function amostra(u8) {
    const a = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(u8.slice().buffer), o = new OfflineAudioContext(1, Math.max(1, Math.ceil(a.duration * 24000)), 24000), s = o.createBufferSource(); s.buffer = a; s.connect(o.destination); s.start(); const x = (await o.startRendering()).getChannelData(0);
    const q = 1200, e = []; for (let i = 0; i + q <= x.length; i += q) { let v = 0; for (let j = i; j < i + q; j++) v += x[j] * x[j]; e.push(Math.sqrt(v / q)); } const topo = [...e].sort((p, r) => r - p)[Math.floor(e.length * .1)] || 1, fala = e.map(v => v > topo * .08 ? 1 : 0), J = 480; let ini = 0;
    if (e.length > J) { let best = -1; for (let i = 0; i + J <= e.length; i++) { if (i && fala[i - 1]) continue; const t = fala.slice(i, i + J).reduce((p, r) => p + r, 0); if (t > best) { best = t; ini = i; } } }
    let fim = Math.min(e.length, ini + J); if (fim < e.length) for (let k = fim; k > fim - 60; k--) if (!fala[k - 1]) { fim = k; break; }
    let r = x.slice(ini * q, fim * q); { // termina como o modelo aprendeu: na última fala, com uma pausa de 80 ms. Sem isso a frase começa com barulho ou palavra errada
      const Q = 480, d = []; for (let i = 0; i + Q <= r.length; i += Q) { let v = 0; for (let j = i; j < i + Q; j++) v += r[j] * r[j]; d.push(v / Q); } const piso = Math.max(...d) / 3162; let u = d.length; while (u > 1 && d[u - 1] <= piso) u--; const n = u * Q, y = new Float32Array(n + 1920); y.set(r.subarray(0, n)); for (let i = 0; i < Q; i++) y[n - Q + i] *= 1 - i / (Q - 1); r = y; }
    let pico = 0; for (const v of r) pico = Math.max(pico, Math.abs(v)); if (pico > 0) for (let i = 0; i < r.length; i++) r[i] *= Math.min(4, .85 / pico); return r;
  }
  async function prepara(arq) { // devolve o nome da voz já pronta para falar
    const v = P.W.get(arq); if (!v?.b) throw new Error('cx:Falta a gravação ' + arq.split('/').pop() + '.'); const h = v.h ?? await marca(v.t, true); await abre(); let emb = await bd.le((forte() ? 'voz2f:' : 'voz2:') + h);
    if (!emb) { await traz([h], true); conta({ fase: 'copiando' }); const pcm = await amostra(deB64(P.textos.get(h).t)); if (pcm.length < 48000) throw new Error('cx:A gravação é curta demais para copiar a voz.'); emb = await pede('codifica', { pcm }, [pcm.buffer]); await bd.poe((forte() ? 'voz2f:' : 'voz2:') + h, emb); }
    await pede('voz', { ref: h, emb }); conta({ fase: '' }); return h;
  }
  // tira o estalo solto antes da primeira palavra e o silêncio sobrando, e começa e termina suave
  function limpaPontas(x) {
    const Q = 240, n = Math.floor(x.length / Q), e = new Float32Array(n); let topo = 0; for (let i = 0; i < n; i++) { let v = 0; for (let j = i * Q; j < (i + 1) * Q; j++) v += x[j] * x[j]; e[i] = v / Q; topo = Math.max(topo, e[i]); } if (!topo) return x;
    const piso = topo / 3162, tr = []; for (let i = 0; i < n; i++) if (e[i] > piso) { const u = tr.at(-1); if (u && i - u[1] <= 5) u[1] = i; else tr.push([i, i]); } if (!tr.length) return x;
    if (tr.length > 1 && tr[0][0] < 40 && tr[0][1] - tr[0][0] < 12 && tr[1][0] - tr[0][1] > 6) tr.shift(); // curto demais para ser palavra, e separado da fala
    const a = Math.max(0, tr[0][0] - 3) * Q, b = Math.min(x.length, (tr.at(-1)[1] + 9) * Q), y = x.slice(a, b), F = Math.min(360, y.length >> 2); for (let i = 0; i < F; i++) { y[i] *= i / F; y[y.length - 1 - i] *= i / F; } return y;
  }
  const buffer = (pcm, t) => { const b = ctx.createBuffer(1, pcm.length, 24000); b.copyToChannel(pcm, 0); const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(t); tocando.push(s); s.onended = () => tocando = tocando.filter(z => z !== s); return b.duration; };
  // ---- cada fala é gerada uma vez, guardada, e toca na hora quando a pessoa clica
  const chave = (texto, arq) => arq + '\n' + (P.W.get(arq)?.h || P.W.get(arq)?.t?.length) + '\n' + texto;
  function largaTudo(todas) { for (const [k, g] of falas) if (todas || !g.fim) { g.morto = 1; falas.delete(k); g.avisa(); } }
  function gera(texto, arq) {
    const k = chave(texto, arq), ja = falas.get(k); if (ja && !ja.erro) return ja;
    const g = { fr: frases(texto), sons: [], fim: 0, morto: 0, erro: null, ouve: new Set(), avisa() { for (const f of [...g.ouve]) f(g); } }; falas.set(k, g); while (falas.size > 8) { const [v, x] = falas.entries().next().value; x.morto = 1; falas.delete(v); }
    fila = fila.then(async () => {
      if (g.morto) return; try {
        const ref = await prepara(arq); for (const f of g.fr) { if (g.morto) return; const r = await pede('fala', { ref, texto: f }); if (g.morto) return; if (!r.pcm.length || !Number.isFinite(r.pcm[r.pcm.length >> 1])) throw new Error('A voz saiu vazia.'); g.sons.push(limpaPontas(r.pcm)); const v = r.pcm.length / 24 / Math.max(1, r.ms); ritmo = ritmo ? ritmo * .6 + v * .4 : v; g.avisa(); }
        g.fim = 1;
      } catch (x) { g.erro = x; if (falas.get(k) === g) falas.delete(k); } g.avisa();
    }); return g;
  }
  // dá para tocar sem engasgar? Sim se acabou, ou se este PC gera mais rápido do que a fala toca
  const podeTocar = g => !!g && (!!g.fim || (g.sons.length > 0 && ritmo > 1.25));
  async function fala(texto, arq) {
    para(); const eu_ = ++vez, antes = falas.get(chave(texto, arq)); if (!antes) largaTudo(); ctx ??= new AudioContext(); ctx.resume(); const g = gera(texto, arq); if (!g.fr.length) return; let ate = 0;
    try {
      for (let i = 0; ; i++) {
        while (eu_ === vez && !g.morto && !g.erro && !g.fim && g.sons.length <= i) { if (ate <= ctx.currentTime && !situacao.fase) conta({ fase: 'falando' }); await new Promise(r => { const f = () => { g.ouve.delete(f); clearTimeout(z); r(); }, z = setTimeout(f, 400); g.ouve.add(f); }); }
        if (eu_ !== vez || g.morto) return; if (g.sons.length <= i) { if (g.erro) throw g.erro; break; }
        if (situacao.fase === 'falando') conta({ fase: '' }); const t = Math.max(ctx.currentTime + .06, ate); ate = t + buffer(g.sons[i], t) + .18;
      }
      Voz.ritmo = ritmo; while (eu_ === vez && ctx.currentTime < ate) await new Promise(r => setTimeout(r, 120));
    } finally { if (eu_ === vez && situacao.fase === 'falando') conta({ fase: '' }); }
  }
  function para() { vez++; for (const s of tocando) { try { s.stop(); } catch { /* já parou */ } } tocando = []; window.speechSynthesis?.cancel(); }
  function solta() { largaTudo(); if (pronto && w) pede('para').catch(() => 0); } // uma pergunta nova não espera a fala antiga ficar pronta
  function esquece(arq) { for (const [k, g] of falas) if (k.startsWith(arq + '\n')) { g.morto = 1; falas.delete(k); } }
  const aquece = arq => { fila = fila.then(() => prepara(arq)).catch(() => 0); };
  return { limpaPontas, fala, para, fecha, prepara, gera, podeTocar, solta, aquece, esquece, forte, baixada: () => !!loc.le('baixou-voz' + (forte() ? '2' : '')), estado: (t, a) => falas.get(chave(t, a)), get situacao() { return situacao; }, get aberto() { return !!w; } };
})();

/* ---- o modelo lê o que está escrito: números, símbolos e abreviações viram palavras ---- */
const UN = 'zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove'.split(' '), DZ = '  vinte trinta quarenta cinquenta sessenta setenta oitenta noventa'.split(' '), CT = ' cento duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos'.split(' ');
function porExtenso(n, fem) {
  n = Math.floor(n); const f = x => fem ? ({ um: 'uma', dois: 'duas' })[x] || x.replace(/entos$/, 'entas') : x;
  if (n < 20) return f(UN[n]); if (n < 100) return DZ[n / 10 | 0] + (n % 10 ? ' e ' + f(UN[n % 10]) : ''); if (n === 100) return 'cem'; if (n < 1000) return f(CT[n / 100 | 0]) + (n % 100 ? ' e ' + porExtenso(n % 100, fem) : '');
  for (const [v, s, p] of [[1e9, 'bilhão', 'bilhões'], [1e6, 'milhão', 'milhões'], [1e3, 'mil', 'mil']]) if (n >= v) { const a = Math.floor(n / v), r = n % v; return (v === 1e3 && a === 1 ? '' : porExtenso(a, v === 1e3 && fem) + ' ') + (a === 1 ? s : p) + (r ? (r < 100 || (r < 1000 && r % 100 === 0) ? ' e ' : ' ') + porExtenso(r, fem) : ''); } return String(n);
}
const ABR = { 'sr': 'senhor', 'sra': 'senhora', 'dr': 'doutor', 'dra': 'doutora', 'prof': 'professor', 'etc': 'etcétera', 'ex': 'exemplo', 'obs': 'observação', 'pág': 'página', 'vc': 'você', 'tb': 'também', 'pq': 'porque' };
function paraFala(t) {
  const nu = s => { s = s.replace(/\.(?=\d{3}\b)/g, ''); const [i, d] = s.split(','); if (i.length > 12) return i.split('').map(c => UN[c]).join(' '); return porExtenso(+i) + (d ? ' vírgula ' + (d[0] === '0' ? d.split('').map(c => UN[c]).join(' ') : porExtenso(+d.slice(0, 4))) : ''); };
  return t.replace(/```[\s\S]*?(```|$)/g, ' O código está na tela. ').replace(/https?:\/\/\S+/g, ' um link ').replace(/[*#`_~>|]/g, ' ').replace(/^\s*[-•]\s+/gm, '').replace(/\p{Extended_Pictographic}|\u200d|\ufe0f/gu, ' ')
    .replace(/\b(sra?|dra?|prof|etc|ex|obs|pág)\.(\s+)(\p{Ll}|\p{Lu}|$)/giu, (_, a, s, c) => ABR[a.toLowerCase()] + (/etc/i.test(a) && /\p{Lu}/u.test(c) ? '. ' : ' ') + c).replace(/\b(vc|tb|pq)\b/gi, a => ABR[a.toLowerCase()])
    .replace(/R\$\s*(\d[\d.]*)(?:,(\d{2}))?/g, (_, a, c) => { const n = +a.replace(/\./g, ''); return porExtenso(n) + (n >= 1e6 && n % 1e6 === 0 ? ' de' : '') + (n === 1 ? ' real' : ' reais') + (+c ? ` e ${porExtenso(+c)} ${+c === 1 ? 'centavo' : 'centavos'}` : ''); })
    .replace(/\b([01]?\d|2[0-3])[:h]([0-5]\d)(?:min|h)?\b/g, (_, h, m) => `${porExtenso(+h, true)} ${+h === 1 ? 'hora' : 'horas'}${+m ? ' e ' + porExtenso(+m) : ''}`).replace(/\b(\d{1,2})\s?h\b/g, (_, h) => `${porExtenso(+h, true)} ${+h === 1 ? 'hora' : 'horas'}`)
    .replace(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/g, (x, d, m, a) => { const M = 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' ')[m - 1]; return M && +d < 32 ? `${+d === 1 ? 'primeiro' : porExtenso(+d)} de ${M}${a ? ' de ' + porExtenso(+a) : ''}` : x; })
    .replace(/\b(\d{1,2})([ºª°])(?=\s|$|[.,])/g, (_, a, g) => { const o = ['', 'primeir', 'segund', 'terceir', 'quart', 'quint', 'sext', 'sétim', 'oitav', 'non', 'décim'][a]; return o ? o + (g === 'ª' ? 'a' : 'o') : porExtenso(+a); })
    .replace(/(\d[\d.]*(?:,\d+)?)\s*%/g, (_, a) => nu(a) + ' por cento').replace(/\d+(?:\.\d{3})*(?:,\d+)?/g, a => ' ' + nu(a) + ' ')
    .replace(/&/g, ' e ').replace(/\+/g, ' mais ').replace(/=/g, ' igual a ').replace(/@/g, ' arroba ').replace(/[()[\]{}]/g, ', ').replace(/[;:]/g, ',').replace(/[–—]/g, ', ').replace(/\s+([,.!?])/g, '$1').replace(/,(\s*,)+/g, ',').replace(/,\s*([.!?])/g, '$1').replace(/[^\S\n]+/g, ' ').trim();
}
function frases(t) {
  const o = []; for (const l of paraFala(t).split(/\n+/)) for (let f of l.match(/[^.!?]+[.!?]*/g) || []) { f = f.trim().replace(/^,\s*/, ''); while (f.length > 170) { let c = f.lastIndexOf(', ', 170); if (c < 60) c = f.lastIndexOf(' ', 170); if (c < 1) break; o.push(f.slice(0, c).replace(/,$/, '')); f = f.slice(c + 1).trim(); } if (/[\p{L}]/u.test(f)) o.push(f); }
  const r = []; for (const f of o) if (r.length && (r.at(-1).length < 25 || f.length < 12) && r.at(-1).length + f.length < 150) r[r.length - 1] += (/[.!?]$/.test(r.at(-1)) ? ' ' : ', ') + f; else r.push(f); return r.slice(0, 60);
}

/* ---- qual voz usar ---- */
const vozClonada = () => { for (const [x, v] of P.W) if (/^vozes-clonadas\/[^/]+\.json$/.test(x)) { try { const j = JSON.parse(v.t); if (j.padrao && j.gravacao && P.W.get('vozes-clonadas/' + j.gravacao)?.b) return 'vozes-clonadas/' + j.gravacao; } catch { /* arquivo com erro */ } } return null; };
async function dizVoz(texto, arq = vozClonada()) {
  if (!arq) return fala_(texto, ...vozPadrao());
  try { await Voz.fala(texto, arq); } catch (x) { if (/desligada/.test(x?.message)) return; log('at', 'A voz clonada falhou: ' + String(x?.message || x).replace(/^cx:/, '')); avisa(/^cx:/.test(x?.message) ? traduz(x) : /fetch|network|HTTP/i.test(x?.message) ? 'Não consegui baixar o programa de voz. Confira a internet.' : /alloc|memory/i.test(x?.message) ? 'Faltou memória para a voz. Feche outros programas.' : 'A voz clonada não funcionou neste PC. Veja o Console.', 6000); }
}
