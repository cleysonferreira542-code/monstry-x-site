'use strict';
/* CORTEX - estúdio para criar IA em equipe.
   A chave abaixo é a pública: quem protege os dados são o login e as funções do banco.
   Nunca coloque aqui a chave secreta (sb_secret_...). */
const URL_BANCO = 'https://rcatompnkqiezpldqkcj.supabase.co';
const CHAVE_PUBLICA = 'sb_publishable_2UeGbGGTPtmK5tMJNn5uFg_hOx6zDW1';
const sb = supabase.createClient(URL_BANCO, CHAVE_PUBLICA);
const AQUI = location.origin + location.pathname;

/* Libera mais de um núcleo para a IA. Recarrega uma vez só, antes de a pessoa começar. */
if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').then(async () => {
  if (window.crossOriginIsolated || sessionStorage.getItem('cx-sw')) return;
  await navigator.serviceWorker.ready; sessionStorage.setItem('cx-sw', '1');
  if (!P.id && !document.querySelector('#tela input:focus')) location.reload();
}).catch(() => 0);

/* ================= ferramentas ================= */
const $ = i => document.getElementById(i);
const E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const sa = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const quando = d => { const x = new Date(d), h = x.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); return x.toDateString() === new Date().toDateString() ? 'hoje, ' + h : x.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ', ' + h; };
const plural = (n, um, mais) => `${n} ${n === 1 ? um : mais}`;
const juntaNomes = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l.at(-1);
const slug = t => sa(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'assunto';
const espera = ms => new Promise(r => setTimeout(r, ms));
const loc = { le: k => { try { return localStorage.getItem('cx-' + k); } catch { return null; } }, poe: (k, v) => { try { localStorage.setItem('cx-' + k, v); } catch { /* sem espaço ou bloqueado */ } } };
let tAviso = 0;
function avisa(t, ms = 3200) { clearTimeout(tAviso); $('avisos').innerHTML = `<p>${E(t)}</p>`; tAviso = setTimeout(() => $('avisos').innerHTML = '', ms); }
const SEGREDO = /sb_secret_[\w-]{10,}|\bsk-[\w-]{20,}|\bAIza[\w-]{30,}|\bgh[pousr]_\w{30,}|-----BEGIN [A-Z ]*PRIVATE KEY/;
function traduz(e) {
  const m = String(e?.message || e || '');
  if (m.startsWith('cx:')) return m.slice(3);
  if (/invalid login/i.test(m)) return 'E-mail ou senha errados.';
  if (/not confirmed/i.test(m)) return 'Falta confirmar o e-mail. Abra a mensagem que chegou na sua caixa de entrada.';
  if (/already registered/i.test(m)) return 'Esse e-mail já tem conta. Clique em entrar.';
  if (/not authorized/i.test(m)) return 'O Supabase não manda e-mail para esse endereço. Fale com quem cuida do Cortex.';
  if (/password.*(6|characters|weak|short)/i.test(m)) return 'A senha precisa ser maior: use pelo menos 8 letras e números.';
  if (/rate limit|too many|security purposes/i.test(m)) return 'Muitas tentativas. Espere alguns minutos e tente de novo.';
  if (/failed to fetch|networkerror|load failed/i.test(m)) return 'Não consegui falar com a nuvem. Confira a internet.';
  if (/could not find the function|schema cache/i.test(m)) return 'O banco ainda não está pronto. Falta rodar o SQL novo no Supabase.';
  if (/jwt|permission denied/i.test(m)) return 'Seu login venceu. Entre de novo.';
  return m || 'Alguma coisa deu errado.';
}
async function rpc(nome, args) { const r = await sb.rpc('cx_' + nome, args); if (r.error) throw r.error; return r.data; }
const hash = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
const limpa = t => t.replace(/\r\n?/g, '\n').replace(/\u0000/g, '').replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '\ufffd');
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode(...u8.subarray(i, i + 32768)); return btoa(s); };
const deB64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
function baixaArquivo(nome, dados, tipo = 'application/zip') { const u = URL.createObjectURL(new Blob([dados], { type: tipo })), a = document.createElement('a'); a.href = u; a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(u), 20000); }
const nomeSeguro = t => String(t).replace(/[^\p{L}\p{N} ._-]+/gu, '').trim() || 'Cortex';
/* guardado neste PC: rascunho do que ainda não foi salvo e a pasta de backup */
const bd = (() => {
  let d; const abre = () => d ??= new Promise((r, x) => { const q = indexedDB.open('cortex', 1); q.onupgradeneeded = () => q.result.createObjectStore('g'); q.onsuccess = () => r(q.result); q.onerror = () => x(q.error); });
  const f = (modo, fn) => abre().then(b => new Promise((r, x) => { const q = fn(b.transaction('g', modo).objectStore('g')); q.onsuccess = () => r(q.result); q.onerror = () => x(q.error); })).catch(() => null);
  return { le: k => f('readonly', s => s.get(k)), poe: (k, v) => f('readwrite', s => s.put(v, k)), tira: k => f('readwrite', s => s.delete(k)) };
})();

/* ================= janela de diálogo ================= */
const D = $('dlg'); let dlgFim = null;
function dlg(h, grande) { D.className = grande ? 'g' : ''; D.innerHTML = h; if (!D.open) D.showModal(); }
const FECHA = '<button class="b" type="button" data-fecha>Fechar</button>', G = '<div style="display:grid;gap:13px">';
D.addEventListener('click', e => { if (e.target === D && !D.querySelector('form')) D.close(); }); // clicar fora fecha
D.addEventListener('close', () => { if (D.open) return; /* já abriu outra caixa: o aviso de fechar é da anterior */ const f = dlgFim; dlgFim = null; f?.(null); });
function pergunta(titulo, texto, sim) {
  return new Promise(r => { if (D.open) D.close(); dlgFim = r; dlg(`${G}<h2>${E(titulo)}</h2><p class="m">${E(texto)}</p><div class="fimd"><button class="b" data-fecha>Cancelar</button><button class="b p" id="dsim">${E(sim)}</button></div></div>`); $('dsim').onclick = () => { dlgFim = null; D.close(); r(true); }; });
}

/* ================= estado do projeto aberto ================= */
let eu = null, perfil = null;
const NOVO = () => ({ id: '', e: null, base: 0, baseM: {}, minha: {}, sid: null, W: new Map(), textos: new Map(), noBanco: new Set(), versoes: new Map(),
  abas: [], at: '', fech: {}, log: [['m', 'Cortex pronto.']], reg: [], res: [], con: 'saida', m: 'criar', tt: 'tempo', chat: [], cmd: null, prova: null, ras: [], rasK: '', conf: null, falha: null, resolvidos: new Map(), salvando: 0, off: 0 });
let P = NOVO();
const papel = () => P.e?.equipe.find(x => x.u === eu)?.papel || 'visitante', dev = () => papel() === 'dev', edita = () => papel() !== 'visitante';
const nome = u => u === eu ? (perfil?.nome || 'Você') : P.e?.equipe.find(x => x.u === u)?.nome || 'Alguém';
const log = (c, t) => { P.log.push([c, t]); if (P.log.length > 300) P.log.shift(); if (P.con === 'saida') con(); };
const mudou = x => { const v = P.W.get(x); return v ? v.h !== P.minha[x] : P.minha[x] != null; };
const sujos = () => [...new Set([...P.W.keys(), ...Object.keys(P.minha)])].filter(mudou);

/* ---- textos: cada conteúdo tem uma marca (hash). O banco só recebe o que ainda não tem ---- */
async function marca(t, b) { const h = await hash(t); if (!P.textos.has(h)) P.textos.set(h, { t, b: !!b }); return h; }
async function traz(marcas, pesados) {
  const falta = [...new Set(marcas)].filter(h => { const v = P.textos.get(h); return !v || (pesados && v.b && v.t == null); }), id = P.id;
  for (let i = 0; i < falta.length; i += pesados ? 1 : 100) {
    const r = await rpc('pegar_textos', { p: id, marcas: falta.slice(i, i + (pesados ? 1 : 100)), pesados: !!pesados });
    if (P.id !== id) throw new Error('cx:Projeto fechado.');
    for (const x of r) { P.textos.set(x.m, { t: x.t, b: x.b, n: x.n }); P.noBanco.add(x.m); }
  }
  const nao = falta.find(h => !P.textos.has(h)); if (nao) throw new Error('cx:Não consegui baixar um dos arquivos. Tente de novo.');
}
async function sobeTextos(M) {
  const v = [...new Set(Object.values(M))].filter(h => !P.noBanco.has(h)); let lote = [], tam = 0;
  const manda = async () => { if (!lote.length) return; const r = await rpc('guardar_textos', { p: P.id, itens: lote.map(h => { const x = P.textos.get(h); return { t: x.t, b: x.b }; }) }); r.forEach(h => P.noBanco.add(h)); if (lote.some(h => !P.noBanco.has(h))) throw new Error('cx:Um arquivo não chegou inteiro. Salve de novo.'); lote = []; tam = 0; };
  for (const h of v) { const n = P.textos.get(h).t.length; if (lote.length >= 100 || tam + n > 2e6) await manda(); lote.push(h); tam += n; }
  await manda();
}
async function versao(n) { if (!P.versoes.has(n)) { const r = await rpc('manifesto', { p: P.id, versao: n }); if (!r) throw new Error('cx:Essa versão não existe mais.'); P.versoes.set(n, r.arquivos); } return P.versoes.get(n); }
async function monta(M) { await traz(Object.values(M)); return new Map(Object.entries(M).map(([x, h]) => [x, { h, b: P.textos.get(h).b, t: P.textos.get(h).t }])); }
async function manifesto() { const M = {}; for (const [x, v] of P.W) { v.h ??= await marca(v.t, v.b); M[x] = v.h; } return M; }
function mudancas(A, B) { const n = [], m = [], a = []; for (const x of Object.keys(B)) if (A[x] == null) n.push(x); else if (A[x] !== B[x]) m.push(x); for (const x of Object.keys(A)) if (B[x] == null) a.push(x); return { n, m, a, total: n.length + m.length + a.length }; }
function resumo(c) {
  const curto = l => l.length <= 3 ? ` (${l.map(x => x.split('/').pop()).join(', ')})` : '', o = [];
  const mem = c.n.filter(x => /^memorias\//.test(x)), n = c.n.filter(x => !/^memorias\//.test(x));
  if (mem.length) o.push(plural(mem.length, 'memória nova', 'memórias novas') + curto(mem)); if (n.length) o.push(plural(n.length, 'arquivo novo', 'arquivos novos') + curto(n));
  if (c.m.length) o.push(plural(c.m.length, 'arquivo mudado', 'arquivos mudados') + curto(c.m)); if (c.a.length) o.push(plural(c.a.length, 'arquivo apagado', 'arquivos apagados') + curto(c.a));
  return o.join(', ') || 'nada mudou';
}

/* ================= juntar trabalhos (linha por linha) ================= */
function diferencas(a, b) {
  let i = 0, x = a.length, y = b.length; while (i < x && i < y && a[i] === b[i]) i++; while (x > i && y > i && a[x - 1] === b[y - 1]) { x--; y--; }
  const n = x - i, m = y - i; if (!n && !m) return []; if (!n || !m || n * m > 4e6) return [{ a0: i, a1: x, b0: i, b1: y }];
  const L = m + 1, T = new Uint16Array((n + 1) * L);
  for (let p = n - 1; p >= 0; p--) for (let q = m - 1; q >= 0; q--) T[p * L + q] = a[i + p] === b[i + q] ? T[(p + 1) * L + q + 1] + 1 : Math.max(T[(p + 1) * L + q], T[p * L + q + 1]);
  const o = []; let p = 0, q = 0, h = null;
  while (p < n || q < m) {
    if (p < n && q < m && a[i + p] === b[i + q]) { if (h) { o.push(h); h = null; } p++; q++; continue; }
    h ??= { a0: i + p, a1: i + p, b0: i + q, b1: i + q };
    if (q >= m || (p < n && T[(p + 1) * L + q] >= T[p * L + q + 1])) h.a1 = i + ++p; else h.b1 = i + ++q;
  }
  if (h) o.push(h); return o;
}
// base, um lado, outro lado. Devolve o texto junto, ou null se os dois mexeram no mesmo lugar
function juntaTexto(base, um, outro, uniao) {
  const o = base.split('\n'), a = um.split('\n'), b = outro.split('\n'), A = diferencas(o, a), B = diferencas(o, b), r = []; let pos = 0, da = 0, db = 0;
  while (A.length || B.length) {
    const lo = Math.min(A[0]?.a0 ?? Infinity, B[0]?.a0 ?? Infinity); let hi = lo, ga = 0, gb = 0, na = 0, nb = 0, anda = 1;
    while (anda) { anda = 0;
      if (A[0] && A[0].a0 <= hi) { const h = A.shift(); hi = Math.max(hi, h.a1); ga += (h.b1 - h.b0) - (h.a1 - h.a0); na++; anda = 1; }
      if (B[0] && B[0].a0 <= hi) { const h = B.shift(); hi = Math.max(hi, h.a1); gb += (h.b1 - h.b0) - (h.a1 - h.a0); nb++; anda = 1; } }
    r.push(...o.slice(pos, lo)); const ta = a.slice(lo + da, hi + da + ga), tb = b.slice(lo + db, hi + db + gb);
    if (!nb) r.push(...ta); else if (!na || ta.join('\n') === tb.join('\n')) r.push(...tb); else if (uniao) r.push(...ta, ...tb); else return null;
    pos = hi; da += ga; db += gb;
  }
  r.push(...o.slice(pos)); return r.join('\n');
}
// aplica em "cur" o que mudou de "base" para "parte"
async function aplica(base, cur, parte, quem, chave) {
  const M = { ...cur }, conf = [], poe = (x, h) => { if (h == null) delete M[x]; else M[x] = h; };
  for (const x of new Set([...Object.keys(base), ...Object.keys(parte)])) {
    const b = base[x], n = parte[x], c = cur[x]; if (b === n || c === n) continue; if (c === b) { poe(x, n); continue; }
    const k = chave + '|' + x + '|' + (c || '') + '|' + (n || ''); if (P.resolvidos.has(k)) { poe(x, P.resolvidos.get(k)); continue; }
    if (c && n) {
      await traz([b, c, n].filter(Boolean)); const [tb, tc, tn] = [b, c, n].map(h => h ? P.textos.get(h) : { t: '' });
      if (!tc.b && !tn.b) {
        if (/^memorias\/indice\.md$/.test(x)) { const l = tc.t.split('\n'); poe(x, await marca(l.concat(tn.t.split('\n').filter(y => y && !l.includes(y))).join('\n').replace(/\n+(- )/g, '\n$1'))); continue; }
        const t = b ? juntaTexto(tb.t, tc.t, tn.t) : null; if (t != null) { poe(x, await marca(t)); continue; }
      }
    }
    conf.push({ x, k, b, c, n, quem });
  }
  return { M, conf };
}
/* o Cortex percebe que todo mundo terminou, junta, testa e avisa */
let juntando = 0;
async function calcula(sem = []) {
  const e = P.e, ps = e.partes.filter(q => q.pronto && !sem.includes(q.u)); let cur = await versao(e.versao); const conf = [], nomes = [];
  for (const q of ps) {
    const m = await rpc('manifesto', { p: P.id, parte: q.u }); if (!m || m.sid !== q.sid) throw new Error('cx:mudou');
    const r = await aplica(await versao(m.base), cur, m.arquivos, q.u, e.versao + ':' + q.sid); cur = r.M; r.conf.forEach(c => { c.antes = [...nomes]; conf.push(c); }); nomes.push(q.u);
  }
  return { M: cur, conf, usadas: Object.fromEntries(ps.map(q => [q.u, q.sid])) };
}
async function tentaJuntar(sem = [], jaTestou = false) {
  const e = P.e, id = P.id; if (juntando || !e || !edita() || !e.partes.some(q => q.pronto)) return;
  if (e.faltam.some(u => !sem.includes(u))) { P.conf = P.falha = null; return; }
  const chave = e.versao + ':' + e.partes.map(q => q.sid + (q.pronto ? '' : '-')).join() + ':' + P.resolvidos.size;
  if (P.tentou === chave && !sem.length) return;
  juntando = 1;
  try {
    const j = await calcula(); if (P.id !== id) return; P.tentou = chave; P.semQuem = sem;
    if (j.conf.length) { P.conf = j; P.falha = null; return props(); }
    P.conf = null; const T = await monta(j.M), res = testes(T), ruim = res.filter(r => !r.ok);
    if (ruim.length) { P.falha = ruim; P.res = res; log('er', 'As partes juntas não passaram nos testes. A versão que funcionava continua valendo.'); return props(); }
    P.falha = null; await sobeTextos(j.M);
    const n = await rpc('criar_versao', { p: id, esperada: e.versao, arquivos: j.M, usadas: j.usadas, sem });
    if (P.id === id) { P.versoes.set(n, j.M); P.resolvidos.clear(); }
  } catch (x) { if (!/cx:mudou|Projeto fechado/.test(x?.message)) { log('er', 'Não consegui juntar: ' + traduz(x)); } else P.tentou = ''; }
  finally { juntando = 0; }
  if (P.id === id) await pulso();
}
function resolve() {
  const c = P.conf?.conf[0]; if (!c) return; const v = h => h ? P.textos.get(h) : null, a = v(c.c), b = v(c.n), txt = !((a?.b) || (b?.b));
  const de = c.antes.length ? juntaNomes(c.antes.map(nome)) : 'Versão ' + P.e.versao, mostra = x => x ? E(x.b ? 'Arquivo de som ou imagem' : x.t) : '<i class="m">Apagou este arquivo</i>';
  dlg(`${G}<h2>Dois mexeram no mesmo lugar</h2><p>${E(c.x)}${P.conf.conf.length > 1 ? `<span class="m">, falta escolher em ${P.conf.conf.length} arquivos</span>` : ''}</p><div class="lados"><div style="display:grid;gap:8px"><b>${E(de)}</b><pre>${mostra(a)}</pre><button class="b" data-r="c">Ficar com este</button></div><div style="display:grid;gap:8px"><b>${E(nome(c.quem))}</b><pre>${mostra(b)}</pre><button class="b" data-r="n">Ficar com este</button></div></div>${txt ? `<label class="r">Ou junte os dois do seu jeito<textarea class="c" id="rj" rows="7" style="font:13px/1.5 var(--mono)">${E(a && b ? juntaTexto(v(c.b)?.t ?? '', a.t, b.t, 1) : (a || b).t)}</textarea></label>` : ''}<div class="fimd">${FECHA}${txt ? '<button class="b p" data-r="j">Usar o texto junto</button>' : ''}</div></div>`, 1);
  D.querySelectorAll('[data-r]').forEach(q => q.onclick = async () => { P.resolvidos.set(c.k, q.dataset.r === 'c' ? c.c : q.dataset.r === 'n' ? c.n : await marca(limpa($('rj').value))); D.close(); await tentaJuntar(P.semQuem || []); if (P.conf) resolve(); });
}

/* ================= testes automáticos ================= */
const BIN = /\.(mp3|png|jpe?g|webp|gif|ico)$/i, TXT = /\.(md|txt|json|jsonl|js|mjs|ts|luau|lua|html|css|py|csv|sql|ps1|psm1|bat|cmd|vbs|cs|xml|ya?ml|toml|ini|svg|gd|tscn)$/i;
function testes(T) {
  const r = [], ks = [...T.keys()].sort(); let n = 0;
  for (const x of ks) { const v = T.get(x); if (v.b) continue;
    if (/\.json$/.test(x)) { n++; try { JSON.parse(v.t); } catch { r.push({ n: x, ok: 0, f: ['o arquivo está com erro: confira vírgulas e aspas'], x }); } }
    else if (/\.m?js$/.test(x)) { n++; let er; for (const tipo of ['module', 'script']) { try { acorn.parse(v.t, { ecmaVersion: 'latest', sourceType: tipo, allowReturnOutsideFunction: true, allowHashBang: true }); er = null; break; } catch (e) { er ??= e; } } if (er) r.push({ n: x, ok: 0, f: [`erro de escrita na linha ${er.loc?.line || '?'}`], x }); } }
  if (n && !r.length) r.push({ n: plural(n, 'arquivo de código sem erro de escrita', 'arquivos de código sem erro de escrita'), ok: 1, f: [] });
  const sabe = sa(ks.filter(x => !/^testes\//.test(x) && !T.get(x).b).map(x => T.get(x).t).join('\n'));
  for (const x of ks.filter(x => /^testes\/.*\.json$/.test(x))) { let j; try { j = JSON.parse(T.get(x).t); } catch { continue; }
    if (!Array.isArray(j?.precisa_ter)) { r.push({ n: x, ok: 0, f: ['falta a lista "precisa_ter"'], x }); continue; }
    const falta = j.precisa_ter.map(String).filter(p => !sabe.includes(sa(p))); r.push({ n: String(j.pedido || x), ok: !falta.length, f: falta.map(t => 'falta ensinar: ' + t), x: falta.length ? regras(T) || x : x }); }
  return r;
}
const regras = T => [...T.keys()].find(x => /^personalidade\/.*regras/.test(x)) || [...T.keys()].find(x => /regras/.test(x));
function rodaTestes() {
  P.res = testes(P.W); P.con = 'testes'; const o = P.res.filter(r => r.ok).length;
  log(o === P.res.length ? 'ok' : 'at', P.res.length ? `Testes da sua parte: ${o} de ${P.res.length} passaram` : 'Não tem teste ainda. Crie um arquivo na pasta testes.'); con();
}

/* ================= salvar ================= */
let tRasc = 0;
function guardaPC() { clearTimeout(tRasc); const p = P; tRasc = setTimeout(async () => { if (P !== p || !p.id) return; const l = sujos(); if (!l.length) return bd.tira('r:' + eu + p.id); bd.poe('r:' + eu + p.id, { base: p.base, minha: p.minha, f: l.map(x => [x, p.W.get(x) ? { t: p.W.get(x).t, b: p.W.get(x).b, h: p.W.get(x).h } : null]) }); }, 700); }
async function salva(pronto = false, quieto = false) {
  if (!P.id || !edita() || P.salvando) return false; const id = P.id; P.salvando = 1; est();
  try {
    const ruim = [...P.W].find(([x, v]) => !v.b && v.t != null && mudou(x) && SEGREDO.test(v.t)); if (ruim) throw new Error(`cx:${ruim[0]} parece ter uma chave secreta. Tire ela antes de salvar.`);
    let M = await manifesto(); if (!pronto && !mudancas(P.minha, M).total) { avisa('Já está tudo salvo'); return true; }
    if (P.e?.backup_com === eu) avisa('Salvando na pasta de backups...', 60000);
    const c = mudancas(P.baseM, M); let r;
    for (let vez = 0; ; vez++) {
      await sobeTextos(M);
      try { r = await rpc('salvar', { p: id, base: P.base, anterior: P.sid, arquivos: M, pronto, resumo: resumo(mudancas(P.baseM, M)) }); break; }
      catch (x) { if (!/cx:outro-lugar/.test(x.message) || vez > 2) throw x; // a mesma pessoa salvou em outra aba ou PC: junta com o que está lá
        const o = await rpc('manifesto', { p: id, parte: eu }); if (!o) { P.sid = null; continue; }
        const j = await aplica(P.minha, o.arquivos, M, eu, 'eu' + o.sid); M = j.M; for (const f of j.conf) M[f.x.replace(/(\.\w+)?$/, ' (deste PC)$1')] = f.n || f.c;
        P.sid = o.sid; P.base = o.base; P.baseM = await versao(o.base); P.W = await monta(M); log('at', 'Você também salvou em outro lugar. Juntei os dois.' + (j.conf.length ? ' Confira os arquivos com "(deste PC)" no nome.' : '')); }
    }
    if (P.id !== id) return false;
    P.minha = M; P.sid = r.sid; guardaPC(); log('m', (r.pronto ? 'Salvo e terminado: ' : 'Salvo na sua parte: ') + resumo(c)); P.res = [];
    const bk = await backup(true); avisa(bk || 'Salvo!', 3600); await pulso(); if (P.chat.length && !quieto) recarregaChat(); return true;
  } catch (x) { avisa(traduz(x), 6000); log('er', 'Não salvou: ' + traduz(x) + ' O que você fez continua guardado neste PC.'); return false; }
  finally { P.salvando = 0; est(); arv(); abas(); }
}
async function terminar() {
  if (P.e?.treino && P.e.treino.por === eu) return pergunta('Seu treino ainda está rodando', 'Espere ele acabar, ou pare e aprove o rascunho antes de terminar.', 'Ir para Treinar').then(s => s && modo('treinar'));
  const M = await manifesto(), c = mudancas(P.baseM, M), ras = P.ras.filter(r => r.para === eu).length, h = await rpc('historico', { p: P.id }).catch(() => ({ meus: [] }));
  if (!c.total) return avisa('Você ainda não mudou nada nesta versão');
  const li = (l, cor, t) => l.map(x => `<div><span>${E(x)}</span><span class="${cor}">${t}</span></div>`).join('');
  dlg(`${G}<h2>Salvar e terminei minha parte</h2><p>Isto entra no projeto: <b>${E(resumo(c))}</b></p><div class="lista" style="max-height:30vh">${li(c.n, 'cor-ok', 'novo')}${li(c.m, 'cor-at', 'mudou')}${li(c.a, 'cor-er', 'apagado')}</div>${ras ? `<p class="recado">${plural(ras, 'rascunho seu ainda espera', 'rascunhos seus ainda esperam')} aprovação e ${ras > 1 ? 'ficam' : 'fica'} para a próxima versão.</p>` : ''}<p class="m">Quando todos terminarem, o Cortex junta sozinho e avisa.</p><div class="fimd">${h.meus.length > 1 ? '<button class="b" id="outro" style="margin-right:auto">Usar outro salvamento</button>' : ''}${FECHA}<button class="b p" id="tsim">Salvar e terminei minha parte</button></div></div>`);
  $('tsim').onclick = async () => { D.close(); await salva(true); }; if ($('outro')) $('outro').onclick = () => historico('meus');
}
async function historico(aba = 'versoes') {
  let h; try { h = await rpc('historico', { p: P.id }); } catch (x) { return avisa(traduz(x)); }
  const V = h.versoes.map(v => `<div><span><b>Versão ${v.n}</b> <span class="m">${E(quando(v.quando))}</span><br>${v.resumo.map(r => `${E(r.nome)}: ${E(r.fez)}`).join('<br>')}</span><button class="b" data-vv="${v.n}">Voltar para esta</button></div>`).join('') || '<p class="m">Nenhuma versão pronta ainda.</p>';
  const S = h.meus.map(s => `<div><span>${E(quando(s.quando))}${s.pronto ? ' <span class="cor-ok">terminado</span>' : ''}<br><span class="m">${E(s.resumo)}</span></span><button class="b" data-ss="${s.id}">Usar este</button></div>`).join('') || '<p class="m">Você ainda não salvou nada.</p>';
  dlg(`${G}<h2>Histórico</h2><div class="seg" style="justify-self:start"><button data-ha="versoes" class="${aba === 'versoes' ? 'on' : ''}">Versões prontas</button><button data-ha="meus" class="${aba === 'meus' ? 'on' : ''}">Meus salvamentos</button></div><p class="m">Escolher um deles traz os arquivos para a sua parte. Nada muda para a equipe até você salvar e terminar.</p><div class="lista">${aba === 'versoes' ? V : S}</div><div class="fimd">${FECHA}</div></div>`);
  D.querySelectorAll('[data-ha]').forEach(b => b.onclick = () => historico(b.dataset.ha));
  const usa = async (args, t) => { try { D.close(); if (sujos().length && !await salva()) return; const m = await rpc('manifesto', { p: P.id, ...args }); if (!m) throw new Error('cx:Esse salvamento não existe mais.'); P.W = await monta(m.arquivos); P.abas = P.abas.filter(x => P.W.has(x)); if (!P.W.has(P.at)) P.at = P.abas.at(-1) || ''; guardaPC(); tudo(); avisa(t + ' está na sua tela. Confira e salve.', 5000); } catch (x) { avisa(traduz(x)); } };
  D.querySelectorAll('[data-vv]').forEach(b => b.onclick = () => usa({ versao: +b.dataset.vv }, 'A versão ' + b.dataset.vv)); D.querySelectorAll('[data-ss]').forEach(b => b.onclick = () => usa({ salvo: +b.dataset.ss }, 'Esse salvamento'));
}

/* ================= backup e download ================= */
async function zip(M) { await traz(Object.values(M), true); const z = {}; for (const [x, h] of Object.entries(M)) { const v = P.textos.get(h); z[x] = v.b ? [deB64(v.t), { level: 0 }] : fflate.strToU8(/\.(bat|cmd)$/i.test(x) ? v.t.replace(/\r?\n/g, '\r\n') : v.t); } /* o Windows só entende .bat com esta quebra de linha */ return new Promise((r, x) => fflate.zip(z, { level: 6 }, (e, d) => e ? x(e) : r(d))); }
const partesNoBackup = new Map();
async function backup(gesto) {
  const e = P.e, quem = e?.backup_com; if (!quem) return 'Salvo! Falta combinar quem guarda o backup.'; if (quem !== eu) return `Salvo! O backup de ${nome(quem)} atualiza quando ele abrir o Cortex.`;
  const dir = await bd.le('b:' + eu + P.id); if (!dir) return 'Salvo! Falta mostrar a pasta de backup neste PC.';
  try {
    if (await dir.queryPermission({ mode: 'readwrite' }) !== 'granted' && !(gesto && await dir.requestPermission({ mode: 'readwrite' }) === 'granted')) { P.bkEspera = 1; return 'Salvo! Falta liberar a pasta de backup.'; }
    const n = nomeSeguro(e.nome), grava = async (arq, d) => { const f = await dir.getFileHandle(arq, { create: true }), w = await f.createWritable(); await w.write(d); await w.close(); };
    if (e.versao) { const a = `${n} versao ${e.versao}.zip`; let tem = 1; try { tem = (await (await dir.getFileHandle(a)).getFile()).size > 0; } catch { tem = 0; } if (!tem) await grava(a, await zip(await versao(e.versao))); }
    const ps = e.partes.filter(q => q.u !== eu); if (P.sid) ps.push({ u: eu, sid: P.sid });
    for (const q of ps) { const k = P.id + q.u; if (partesNoBackup.get(k) === q.sid) continue; const m = q.u === eu ? P.minha : (await rpc('manifesto', { p: P.id, parte: q.u }))?.arquivos; if (m) { await grava(`${n} parte de ${nomeSeguro(nome(q.u))}.zip`, await zip(m)); partesNoBackup.set(k, q.sid); } }
    P.bkEspera = 0; return 'Salvo!';
  } catch (x) { log('at', 'O backup não foi feito: ' + (x?.name === 'NotFoundError' ? 'a pasta não está mais no lugar.' : traduz(x))); return 'Salvo na nuvem, mas o backup falhou. Veja o Console.'; }
}
function telaBackup() {
  const q = P.e.backup_com, tem = 'showDirectoryPicker' in window;
  dlg(`${G}<h2>Pasta de backup</h2><p>${q ? `O backup está com ${E(nome(q))}.` : 'Combinem na equipe quem vai guardar. Essa pessoa cria uma pasta no PC dela e mostra aqui.'}</p>${tem ? '' : '<p class="recado er">Este navegador não deixa salvar em pasta. Use Chrome, Edge ou Opera no computador.</p>'}<div class="fimd">${FECHA}${q === eu ? '<button class="b" id="bkn">Não guardar mais</button>' : ''}${dev() && tem ? `<button class="b p" id="bks">${q === eu ? 'Trocar a pasta' : 'Eu guardo: escolher pasta'}</button>` : ''}</div></div>`);
  if ($('bks')) $('bks').onclick = async () => { try { const d = await showDirectoryPicker({ mode: 'readwrite', id: 'cortex' }); D.close(); await bd.poe('b:' + eu + P.id, d); await rpc('backup', { p: P.id, comigo: true }); partesNoBackup.clear(); await pulso(); avisa('Salvando na pasta de backups...', 30000); avisa(await backup(true)); props(); } catch (x) { if (x.name !== 'AbortError') avisa(traduz(x)); } };
  if ($('bkn')) $('bkn').onclick = async () => { try { await rpc('backup', { p: P.id, comigo: false }); await bd.tira('b:' + eu + P.id); D.close(); await pulso(); } catch (x) { avisa(traduz(x)); } };
}
function telaBaixar() {
  const v = P.e.versao; dlg(`${G}<h2>Baixar ${E(P.e.nome)}</h2>${v ? `<p>A versão ${v} está pronta e testada.</p>` : '<p>Ainda não tem uma versão pronta. Dá para baixar a sua parte.</p>'}${P.e.backup_com ? '' : '<p class="recado">Antes, criem uma pasta de backups de segurança no computador. É em Projeto, Pasta de backup.</p>'}<div class="fimd">${FECHA}<button class="b" id="bm">Baixar minha parte</button>${v ? `<button class="b p" id="bv">Baixar versão ${v}</button>` : ''}</div></div>`);
  const vai = async (M, n) => { D.close(); avisa('Preparando o ZIP...', 30000); try { baixaArquivo(nomeSeguro(n) + '.zip', await zip(M)); avisa('Baixado!'); } catch (x) { avisa(traduz(x)); } };
  $('bm').onclick = async () => vai(await manifesto(), `${P.e.nome} parte de ${nome(eu)}`); if ($('bv')) $('bv').onclick = async () => vai(await versao(v), `${P.e.nome} versao ${v}`);
}

/* ================= pulso: o que mudou na equipe ================= */
let tPulso = 0, pulsando = null;
function pulso() { return pulsando ??= pulsa().finally(() => pulsando = null); }
// o treino desta pessoa fica em e.treino; os dos outros continuam em e.treinos
const meuTreino = e => { e.treinos ??= e.treino ? [e.treino] : []; e.treino = e.treinos.find(t => t.por === eu) || null; return e; };
async function pulsa() {
  const id = P.id; if (!id) return; clearTimeout(tPulso);
  try {
    const e = meuTreino(await rpc('estado', { p: id })); if (P.id !== id) return; const velho = P.e; P.e = e; P.off = 0;
    if (P.sid != null && !e.partes.some(q => q.u === eu)) P.sid = null;
    if (velho && e.versao > velho.versao) { log('ok', `${e.nome} versão ${e.versao} pronta! Já pode testar.`); }
    if (e.versao > P.base && !e.partes.some(q => q.u === eu) && !P.salvando) await avanca(e.versao);
    if (velho && e.versao > velho.versao) { avisa(`${e.nome} versão ${e.versao} pronta! Já pode testar.`, 7000); if (e.backup_com === eu) backup(false); if (P.chat.length) recarregaChat(); }
    const minhaNoBanco = e.partes.find(q => q.u === eu); if (minhaNoBanco && minhaNoBanco.sid !== P.sid && !P.salvando && !sujos().length) { const m = await rpc('manifesto', { p: id, parte: eu }); if (m && P.id === id) { P.W = await monta(m.arquivos); P.minha = m.arquivos; P.sid = m.sid; P.base = m.base; P.baseM = await versao(m.base); arv(); abas(); ed(1); } }
    if (velho?.treino && !e.treino) { log('ok', 'Treino terminado: ' + velho.treino.assunto); avisa(e.rascunhos.length > velho.rascunhos.length ? 'Treino terminado. Confira o rascunho.' : 'Treino terminado.', 5000); }
    const k = e.rascunhos.join(); if (k !== P.rasK) { P.ras = k ? await rpc('rascunhos_ler', { p: id }) : []; P.rasK = k; if (P.m === 'treinar') direita(); }
    if (JSON.stringify(velho?.niveis) !== JSON.stringify(e.niveis) && P.m === 'treinar') direita();
    if (!!velho?.treino !== !!e.treino || velho?.treino?.estado !== e.treino?.estado) { if (P.tt === 'tempo') esquerda(); } else pintaTreino();
    if (e.faltam.length || !e.partes.some(q => q.pronto)) P.conf = P.falha = null;
    presenca(); buscaFotos(); gente(); props(); areas(); est(); fontes(); tentaJuntar(); ajuda();
  } catch (x) {
    if (P.id !== id) return; if (/Você não está nesse projeto/.test(x?.message)) { avisa('Esse projeto não está mais disponível para você.', 6000); return projetos(); }
    P.off = 1; est(); if (!P.e) throw x;
  } finally { if (P.id === id) { clearTimeout(tPulso); tPulso = setTimeout(pulso, P.off ? 10000 : document.hidden ? 20000 : 6000); } }
}
addEventListener('online', () => pulso()); document.addEventListener('visibilitychange', () => { if (!document.hidden) pulso(); });
// saiu versão nova: traz para a tela sem perder o que a pessoa ainda não salvou
async function avanca(n) {
  const nova = await versao(n), M = await manifesto(), j = await aplica(P.minha, nova, M, eu, 'av' + n);
  for (const c of j.conf) { if (c.n) j.M[c.x] = c.n; else delete j.M[c.x]; if (c.c) { const y = c.x.replace(/(\.\w+)?$/, ` (versão ${n})$1`); j.M[y] = c.c; log('at', `${c.x} mudou na versão nova e na sua tela. Guardei a outra como ${y}.`); } }
  const W = await monta(j.M); for (const [x, v] of W) if (j.M[x] === undefined) W.delete(x);
  P.base = n; P.baseM = P.minha = nova; P.W = W; P.abas = P.abas.filter(x => W.has(x)); if (!W.has(P.at)) P.at = P.abas.at(-1) || ''; guardaPC(); arv(); abas(); ed(1);
}

/* ================= telas de entrada ================= */
const LOGO = '<div class="marca"><svg viewBox="0 0 32 32" fill="none" stroke="#4a9eff" stroke-width="2.600" stroke-linejoin="round" aria-hidden="true"><path d="M16 3l11 6.500v13L16 29 5 22.500v-13z"/><path d="M16 11v10M11.500 13.500l9 5M20.500 13.500l-9 5" stroke="#e8ecf3" stroke-linecap="round"/></svg>Cortex</div>';
function telaLogin(m = 'entrar', recado = '') {
  P = NOVO(); clearTimeout(tPulso); ajuda(); if (!ajudando) window.Motor?.desliga(); Voz.para(); if (Voz.aberto) Voz.fecha(); $('tela').hidden = false;
  const T = { entrar: ['Entrar', 'Entrar'], criar: ['Criar conta', 'Criar conta'], esqueci: ['Esqueci a senha', 'Mandar e-mail'], nova: ['Escolha uma senha nova', 'Salvar senha'] }[m];
  $('tela').innerHTML = `<div class="cx">${LOGO}<h1>${T[0]}</h1><p class="recado">${E(recado)}</p><form id="flog">${m === 'criar' ? '<label class="r">Seu nome<input class="c" name="nome" required maxlength="40" autocomplete="nickname"></label>' : ''}${m !== 'nova' ? '<label class="r">E-mail<input class="c" name="email" type="email" required autocomplete="email"></label>' : ''}${m !== 'esqueci' ? `<label class="r">Senha<input class="c" name="senha" type="password" required minlength="${m === 'entrar' ? 1 : 8}" autocomplete="${m === 'entrar' ? 'current' : 'new'}-password"></label>` : ''}<p class="er" role="alert" id="elog"></p><button class="b p">${T[1]}</button></form><div class="lin">${m === 'entrar' ? '<button class="link" data-l="criar">Ainda não tenho conta</button><button class="link" data-l="esqueci">Esqueci a senha</button>' : m !== 'nova' ? '<button class="link" data-l="entrar">Já tenho conta</button>' : ''}</div></div>`;
  $('tela').querySelectorAll('[data-l]').forEach(b => b.onclick = () => telaLogin(b.dataset.l));
  $('flog').onsubmit = async e => {
    e.preventDefault(); const f = e.target, b = f.querySelector('button'), v = n => f.elements[n]?.value.trim(); b.disabled = true; $('elog').textContent = '';
    try {
      if (m === 'entrar') { const r = await sb.auth.signInWithPassword({ email: v('email'), password: f.elements.senha.value }); if (r.error) throw r.error; }
      if (m === 'criar') { const r = await sb.auth.signUp({ email: v('email'), password: f.elements.senha.value, options: { data: { nome: v('nome') }, emailRedirectTo: AQUI } }); if (r.error) throw r.error; if (!r.data.session) return telaLogin('entrar', 'Conta criada. Se chegar um e-mail de confirmação, abra ele antes de entrar.'); }
      if (m === 'esqueci') { const r = await sb.auth.resetPasswordForEmail(v('email'), { redirectTo: AQUI }); if (r.error) throw r.error; return telaLogin('entrar', 'Se esse e-mail tiver conta, vai chegar um link para trocar a senha.'); }
      if (m === 'nova') { const r = await sb.auth.updateUser({ password: f.elements.senha.value }); if (r.error) throw r.error; trocaSenha = 0; }
      await projetos();
    } catch (x) { if ($('elog')) $('elog').textContent = traduz(x); b.disabled = false; }
  };
}
async function projetos() {
  if (P.id && sujos().length && !P.salvando) await salva();
  saiu(); P = NOVO(); clearTimeout(tPulso); ajuda(); if (!ajudando) window.Motor?.desliga(); Voz.para(); if (Voz.aberto) Voz.fecha(); $('tela').hidden = false; location.hash = '';
  const u = (await sb.auth.getSession()).data.session?.user; if (!u) return telaLogin(); eu = u.id;
  try { perfil = await rpc('eu', { meu_nome: u.user_metadata?.nome || u.email.split('@')[0] }); }
  catch (x) { $('tela').innerHTML = `<div class="cx">${LOGO}<p class="recado er">${E(traduz(x))}</p><div class="lin"><button class="b p" id="dn">Tentar de novo</button><button class="b" id="sair">Sair</button></div></div>`; $('dn').onclick = projetos; $('sair').onclick = sair; return; }
  const vivos = perfil.projetos.filter(p => !p.apagado_em), lixo = perfil.projetos.filter(p => p.apagado_em);
  $('tela').innerHTML = `<div class="cx largo"><div class="lin e">${LOGO}<div class="lin"><button class="b s" id="mnome" title="Meu perfil">${rosto(perfil.nome, perfil.foto, 28)}${E(perfil.nome)}</button><button class="b" id="sair">Sair</button></div></div><h1>${vivos.length ? 'Seus projetos' : 'Crie a sua IA'}</h1><div class="projs">${vivos.map(p => `<button data-ab="${p.id}"><b>${E(p.nome)}</b><span>${p.versao ? 'Versão ' + p.versao : 'Sem versão pronta'}</span><span class="m">${E(juntaNomes(p.gente))}</span></button>`).join('')}<button class="nv" id="cria">Criar projeto</button></div><form id="fconv" class="lin"><label class="r" style="flex:1 1 220px">Recebeu um convite?<input class="c" id="cod" placeholder="Código do convite" required autocomplete="off" maxlength="20"></label><button class="b" style="align-self:end">Entrar na equipe</button></form><p class="er" id="econv" role="alert"></p>${lixo.length ? `<h2>Lixeira</h2><div class="projs">${lixo.map(p => `<div><b>${E(p.nome)}</b><span class="m">Some de vez em ${Math.max(0, 30 - Math.floor((Date.now() - new Date(p.apagado_em)) / 864e5))} dias</span>${p.papel === 'dev' ? `<button class="b" data-re="${p.id}">Trazer de volta</button>` : ''}</div>`).join('')}</div>` : ''}</div>`;
  $('sair').onclick = sair;
  $('tela').querySelectorAll('[data-ab]').forEach(b => b.onclick = () => abreProjeto(b.dataset.ab));
  $('tela').querySelectorAll('[data-re]').forEach(b => b.onclick = async () => { try { await rpc('restaurar', { p: b.dataset.re }); projetos(); } catch (x) { avisa(traduz(x)); } });
  $('cria').onclick = () => { dlg(`<form id="fproj"><h2>Novo projeto</h2><label class="r">Nome da IA<input class="c" id="pn" required maxlength="40" autocomplete="off" placeholder="Jarvis"></label><p class="er" id="eproj" role="alert"></p><div class="fimd">${FECHA}<button class="b p">Criar</button></div></form>`); $('fproj').onsubmit = async e => { e.preventDefault(); e.submitter && (e.submitter.disabled = true); try { const id = await rpc('criar_projeto', { nome: $('pn').value }); D.close(); abreProjeto(id); } catch (x) { $('eproj').textContent = traduz(x); e.submitter && (e.submitter.disabled = false); } }; };
  $('mnome').onclick = () => meuPerfil(projetos);
  $('fconv').onsubmit = async e => { e.preventDefault(); try { abreProjeto(await rpc('entrar', { codigo: $('cod').value })); } catch (x) { $('econv').textContent = traduz(x); } };
}
async function sair() { if (P.id && sujos().length && !await salva()) return; await saiu(); await sb.auth.signOut(); telaLogin(); }
async function abreProjeto(id) {
  $('tela').hidden = false; $('tela').innerHTML = `<div class="cx">${LOGO}<p class="m">Abrindo os arquivos...</p></div>`; P = NOVO(); P.id = id; const p = P;
  try {
    await pulsaAbre(); if (P !== p) return; location.hash = id; $('tela').hidden = true; abreTela(); tudo(); pulso();
  } catch (x) { if (P !== p) return; $('tela').innerHTML = `<div class="cx">${LOGO}<p class="recado er">${E(traduz(x))}</p><button class="b p" id="dn">Voltar</button></div>`; $('dn').onclick = projetos; }
}
async function pulsaAbre() {
  const id = P.id, e = meuTreino(await rpc('estado', { p: id })), q = e.partes.find(x => x.u === eu); P.e = e;
  if (q) { const m = await rpc('manifesto', { p: id, parte: eu }); P.base = m.base; P.baseM = await versao(m.base); P.minha = m.arquivos; P.sid = m.sid; } else { P.base = e.versao; P.baseM = P.minha = await versao(e.versao); }
  P.W = await monta(P.minha);
  const r = await bd.le('r:' + eu + id); // o que ficou sem salvar neste PC
  if (r?.f?.length) { const M = { ...r.minha }; for (const [x, v] of r.f) if (v) M[x] = v.t != null ? await marca(v.t, v.b) : v.h; else delete M[x]; const j = await aplica(r.minha, P.minha, M, eu, 'pc'); for (const c of j.conf) if (c.n) j.M[c.x] = c.n; P.W = await monta(j.M); const volta = sujos().filter(x => P.W.has(x)); if (volta.length) { log('at', 'Recuperei o que você não tinha salvado: ' + volta.join(', ')); avisa('Recuperei o que você não tinha salvado', 5000); } /* o que foi apagado continua apagado, sem aviso */ }
}
