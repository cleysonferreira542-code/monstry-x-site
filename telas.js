'use strict';
/* CORTEX - telas do estúdio */
const PARTES = { personalidade: 'Personalidade', memorias: 'Memórias', treino: 'Treino', 'vozes-clonadas': 'Vozes clonadas', 'criar-voz': 'Criar voz', internet: 'Internet', 'assistente-de-pc': 'Assistente de PC', 'editar-video': 'Editar vídeo', permissoes: 'Permissões', telas: 'Telas', testes: 'Testes' }, ORDEM = Object.keys(PARTES);
const pasta = x => x.includes('/') ? x.slice(0, x.lastIndexOf('/')) : '';
const titulo = p => p ? (PARTES[p] || p.split('/').map(q => PARTES[q] || q[0].toUpperCase() + q.slice(1).replace(/[-_]/g, ' ')).join(' / ')) : 'Fora das pastas';
const COD = /\.(m?js|ts|html|css|py|sql|ps1|psm1|bat|cmd|vbs|cs|xml|svg)$/;
const ico = f => { const c = COD.test(f), j = /\.jsonl?$/.test(f), a = BIN.test(f); return `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" style="color:${/\.py$/.test(f) ? '#6fe0c3' : c ? '#4a9eff' : j ? '#f2bf4e' : a ? '#c9a8ff' : '#a3adbd'}"><path d="${c ? 'M9 8l-5 4 5 4M15 8l5 4-5 4' : j ? 'M9 4c-4 0-1 7-5 8 4 1 1 8 5 8M15 4c4 0 1 7 5 8-4 1-1 8-5 8' : /\.mp3$/.test(f) ? 'M9 18V6l10-2v12M6 20a3 2.500 0 1 0 0-5 3 2.500 0 0 0 0 5' : a ? 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4' : 'M6 3h9l4 4v14H6zM9 11h7M9 15h7'}"/></svg>`; };
const svg = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

/* ================= as áreas: cada uma é uma tela ================= */
const AREAS = { criar: ['Arquivos', 'Pastas, código e textos da IA', 'M3 6h6l2 3h10v10H3z'], vozes: ['Vozes', 'Gravações, análise e criar voz', 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3'], treinar: ['Treinar', 'Ensinar, aprovar rascunhos e prova', 'M12 5L2 10l10 5 10-5zM6 12.500V17c3 2.500 9 2.500 12 0v-4.500'], testar: ['Testar', 'Conversar com a IA e ensinar falando', 'M4 5h16v11H9l-5 4z'] };
const naArea = (x, a) => x.online && x.u !== eu && (a === 'criar' ? /^(mexendo em|vendo .*\.)|^nos arquivos/ : a === 'vozes' ? /^nas vozes/ : a === 'treinar' ? /^na tela de treinar/ : /^testando/).test(x.fazendo);
function areas() {
  if (P.m !== 'areas' || !P.e) return; const e = P.e, n = sujos().length, tr = e.treino, ou = e.treinos.filter(t => t.por !== eu), vz = [...P.W.keys()].filter(x => /^vozes-clonadas\/.+\.mp3$/.test(x)).length;
  const st = { criar: plural(P.W.size, 'arquivo', 'arquivos') + (n ? `, ${n} sem salvar` : ''), vozes: plural(vz, 'gravação', 'gravações'), treinar: tr ? `Seu treino: ${tr.assunto}` : ou.length ? `${juntaNomes(ou.map(t => nome(t.por)))} treinando` : e.rascunhos.length ? plural(e.rascunhos.length, 'rascunho para aprovar', 'rascunhos para aprovar') : 'Nenhum treino agora', testar: e.versao ? 'Versão ' + e.versao + ' pronta' : 'Sem versão pronta ainda' };
  const h = `<div class="dentro"><div><h2>${E(e.nome)}</h2><p class="m">Clique na área em que você vai mexer.</p></div>${P.conf || P.falha ? `<div class="cx-aviso ${P.falha ? 'ruim' : ''}"><p>${P.falha ? 'As partes juntas não passaram nos testes.' : 'Dois mexeram no mesmo lugar.'} Entre em Arquivos para resolver.</p></div>` : ''}<div class="cartoes">${Object.entries(AREAS).filter(([k]) => edita() || k !== 'treinar').map(([k, a]) => `<button data-m="${k}">${svg(a[2]).replace('class="i"', '')}<b>${a[0]}</b><span class="m">${a[1]}</span><span class="la"><span>${E(st[k])}</span><span>${e.equipe.filter(x => naArea(x, k)).map(x => `<span title="${E(x.nome)}">${rostoDe(x, 30)}</span>`).join('')}</span></span></button>`).join('')}</div></div>`;
  if (P.areasK !== h) { P.areasK = h; $('areas').innerHTML = h; }
}
const chTela = () => 'tela:' + eu + P.id;
function abreTela() { // as abas voltam como esta pessoa deixou, mas a entrada é sempre pelas áreas
  let g = {}; try { g = JSON.parse(loc.le(chTela()) || '{}'); } catch { /* começa do zero */ }
  P.abas = (g.abas || []).filter(x => P.W.has(x)); P.at = P.W.has(g.at) && P.abas.includes(g.at) ? g.at : P.abas.at(-1) || ''; P.fech = g.fech || {}; P.m = 'areas'; document.body.dataset.papel = papel();
}
const lembraTela = () => { if (P.id && P.e) loc.poe(chTela(), JSON.stringify({ abas: P.abas, at: P.at, fech: P.fech })); };

/* ================= arquivos ================= */
function arv() {
  const k = [...P.W.keys()], ps = [...new Set(k.map(pasta))].sort((a, b) => (ORDEM.indexOf(a) + 1 || 99) - (ORDEM.indexOf(b) + 1 || 99) || a.localeCompare(b));
  $('prjn').textContent = P.e?.nome || 'Arquivos'; $('subir').hidden = $('novo').hidden = !edita(); lembraTela();
  $('arv').innerHTML = k.length ? ps.map(p => `<div class="gr"><button class="gt" data-p="${E(p)}" aria-expanded="${!P.fech[p]}">${svg('M6 9l6 6 6-6')}<span>${E(titulo(p))}</span></button>${P.fech[p] ? '' : k.filter(x => pasta(x) === p).sort().map(x => `<button class="f ${x === P.at ? 'sel' : ''}" data-f="${E(x)}" title="${E(x)}">${ico(x)}<span>${E(x.split('/').pop().replace(/\.(md|txt|json)$/, ''))}${mudou(x) ? ' •' : ''}</span></button>`).join('')}</div>`).join('') : `<div class="nada"><p>Nenhum arquivo ainda.</p></div>`;
}
function abas() { $('abas').innerHTML = P.abas.map(x => `<div class="${x === P.at ? 'on' : ''}"><button data-f="${E(x)}">${E(x.split('/').pop())}${mudou(x) ? ' •' : ''}</button><button data-x="${E(x)}" aria-label="Fechar ${E(x)}">×</button></div>`).join(''); }
let edChave = '';
function ed(novo) {
  const x = P.at, v = x && P.W.get(x); $('vazio').hidden = !!v; $('corpo').hidden = !v || v.b; $('mid').hidden = !(v && v.b); $('fer').hidden = !v;
  if (!v) { edChave = ''; ferrFecha(); const n = P.W.size; $('fer').innerHTML = '';
    $('vazio').innerHTML = `<div class="z"><h2>${n ? 'Escolha um arquivo' : 'Suba a pasta da ' + E(P.e?.nome || 'IA')}</h2><p>${n ? 'Clique em um arquivo da lista para abrir.' : 'Escolha uma pasta que já tem os arquivos ou crie os seus arquivos aqui dentro. Também dá para arrastar a pasta ou um ZIP para cá.'}</p>${edita() ? '<div class="lin" style="justify-content:center"><button class="b p" data-a="pasta">Escolher pasta</button><button class="b" data-a="novo">Criar arquivos</button></div>' : ''}</div>`; return; }
  if (edChave !== x) { ferrFecha(); ferramentas(x); }
  if (v.b) { if (edChave !== x) midia(x); edChave = x; return; }
  if (novo || edChave !== x) Editor.abre(P.id + x, x, v.t, !edita()); edChave = x;
}
Editor.cria($('ed'), (x, t) => { if (!P.W.has(x) || !edita()) return; t = limpa(t); const s = P.textos.get(P.minha[x]); P.W.set(x, s && s.t === t ? { t, h: P.minha[x] } : { t }); P.res = []; guardaPC(); abas(); arv(); est(); verMd(); });
function abre(x) { if (!P.W.has(x)) return; if (P.m !== 'criar') modo('criar'); if (!P.abas.includes(x)) P.abas.push(x); P.at = x; delete P.fech[pasta(x)]; tela('ed'); arv(); abas(); ed(); }
const tela = v => document.querySelector('main').dataset.v = v;
async function midia(x) {
  $('mid').innerHTML = '<p class="m">Abrindo...</p>'; const v = P.W.get(x);
  try { const h = v.h ?? await marca(v.t, true); await traz([h], true); if (P.at !== x) return; const u = URL.createObjectURL(new Blob([deB64(P.textos.get(h).t)], { type: /\.mp3$/i.test(x) ? 'audio/mpeg' : 'image/' + x.split('.').pop().toLowerCase().replace('jpg', 'jpeg').replace('ico', 'x-icon') })); $('mid').innerHTML = `<p>${E(x)}</p>${/\.mp3$/i.test(x) ? `<audio controls src="${u}"></audio>` : `<img alt="${E(x)}" src="${u}">`}`; }
  catch (e) { $('mid').innerHTML = `<p class="er">${E(traduz(e))}</p>`; }
}
function poeArquivos(l) { for (const [x, t, b] of l) P.W.set(x, b ? { t, b: true } : { t }); Promise.all(l.map(async ([x]) => { const v = P.W.get(x); if (v) v.h = await marca(v.t, v.b); })).then(() => { guardaPC(); edChave = ''; tudo(); log('m', `Entraram ${plural(l.length, 'arquivo', 'arquivos')} na sua parte. Salve para mandar para a nuvem.`); avisa(`${plural(l.length, 'arquivo no projeto', 'arquivos no projeto')}. Agora é só salvar.`); }); }
async function sobe(fs) {
  if (!P.id || !edita()) return; const l = [], fora = [], voz = [];
  const entra = (p, u8) => {
    p = p.replace(/\\/g, '/').replace(/^\/+/, ''); if (!p || p.endsWith('/') || /(^|\/)(\.|__MACOSX|desktop\.ini|Thumbs\.db|node_modules\/)/i.test(p) || p.split('/').includes('..') || p.length > 200) return;
    if (/\.(wav|ogg|m4a|opus|aac|flac|wma)$/i.test(p)) return fora.push(`${p}: não é MP3, que é o único áudio aceito`);
    if (/\.mp3$/i.test(p)) return u8.length > 4e6 ? fora.push(`${p}: passou de 4 MB`) : voz.push({ n: p.split('/').pop(), u8 });
    if (BIN.test(p)) return u8.length > 4e6 ? fora.push(`${p}: passou de 4 MB`) : l.push([p, b64(u8), true]);
    if (!TXT.test(p)) return fora.push(`${p}: tipo de arquivo não aceito`); if (u8.length > 9e5) return fora.push(`${p}: passou de 900 KB`);
    const utf16 = u8[0] === 255 && u8[1] === 254; l.push([p, limpa(new TextDecoder(utf16 ? 'utf-16le' : 'utf-8').decode(u8))]);
  };
  avisa('Lendo os arquivos...', 60000);
  for (const f of fs) { const u8 = new Uint8Array(await f.arrayBuffer()), p = f.cxCaminho || f.webkitRelativePath || f.name;
    if (/\.zip$/i.test(f.name)) { try { const z = await new Promise((r, x) => fflate.unzip(u8, { filter: a => a.originalSize < 6e6 }, (e, d) => e ? x(e) : r(d))); const ks = Object.keys(z), r0 = ks[0]?.split('/')[0] + '/', raiz = ks.every(k => k.startsWith(r0)) ? r0.length : 0; for (const k of ks) entra(k.slice(raiz), z[k]); } catch { fora.push(`${f.name}: não consegui abrir o ZIP`); } }
    else entra(p.includes('/') ? p.split('/').slice(1).join('/') : p, u8); }
  $('avisos').innerHTML = ''; if (fora.length) { fora.slice(0, 40).forEach(t => log('at', 'Ficou de fora: ' + t)); avisa(`${plural(fora.length, 'arquivo ficou', 'arquivos ficaram')} de fora. Veja o Console.`, 5000); }
  if (voz.length) P.vozesEspera = voz; const depois = () => { if (P.vozesEspera) { const v = P.vozesEspera; P.vozesEspera = null; analisaVozes(v, l); } }; if (!l.length) return depois(); const ig = []; for (const [x, t, b] of l) { const v = P.W.get(x); if (v && (v.h ?? await marca(v.t, v.b)) !== await marca(t, b)) ig.push(x); }
  if (!ig.length) { poeArquivos(l); return depois(); }
  dlg(`${G}<h2>Já existem com outro conteúdo</h2><div class="lista">${ig.map(x => `<div>${E(x)}</div>`).join('')}</div><div class="fimd">${FECHA}<button class="b" id="g2">Guardar os dois</button><button class="b p" id="g1">Trocar</button></div></div>`);
  $('g1').onclick = () => { D.close(); poeArquivos(l); depois(); }; $('g2').onclick = () => { D.close(); poeArquivos(l.map(([x, t, b]) => [ig.includes(x) ? x.replace(/(\.\w+)$/, ' (novo)$1') : x, t, b])); depois(); };
}
for (const i of ['fdir', 'farq', 'fvozes']) $(i).onchange = e => { sobe([...e.target.files]); e.target.value = ''; };
addEventListener('dragover', e => { if (P.id && [...e.dataTransfer?.types || []].includes('Files')) { e.preventDefault(); document.body.classList.add('solta'); } });
addEventListener('dragleave', e => { if (!e.relatedTarget) document.body.classList.remove('solta'); });
addEventListener('drop', async e => {
  if (!P.id || !e.dataTransfer?.files.length) return; e.preventDefault(); document.body.classList.remove('solta');
  const it = [...e.dataTransfer.items || []].map(i => i.webkitGetAsEntry?.()).filter(Boolean), fs = [...e.dataTransfer.files]; if (!it.some(i => i.isDirectory)) return sobe(fs); const o = [];
  const anda = async (n, p) => { if (n.isFile) { const f = await new Promise((r, x) => n.file(r, x)); f.cxCaminho = p + n.name; o.push(f); } else { const rd = n.createReader(); let b; do { b = await new Promise((r, x) => rd.readEntries(r, x)); for (const q of b) await anda(q, p + n.name + '/'); } while (b.length); } };
  try { for (const i of it) await anda(i, ''); sobe(o); } catch { avisa('Não consegui ler essa pasta'); }
});
const TIPOS = {
  py: ['Python', 'Funções e treino', n => `# ${n}\n\ndef principal():\n    print("Funcionou!")\n\n\nif __name__ == "__main__":\n    principal()\n`], js: ['JavaScript', 'Ferramentas da IA', n => `// ${n}\nexport function principal() {\n  return 'Funcionou!';\n}\n\nconsole.log(principal());\n`],
  html: ['Tela (HTML)', 'Uma tela da IA', n => `<!DOCTYPE html>\n<html lang="pt-BR">\n<head>\n  <meta charset="utf-8">\n  <title>${n}</title>\n  <style>\n    body { font-family: sans-serif; padding: 20px; }\n  </style>\n</head>\n<body>\n  <h1>${n}</h1>\n</body>\n</html>\n`], css: ['Estilo (CSS)', 'O visual de uma tela', () => 'body {\n  font-family: sans-serif;\n}\n'],
  md: ['Texto (.md)', 'Personalidade, regras, memórias', n => `# ${n}\n\n`], json: ['Ajustes (JSON)', 'Opções e permissões', () => '{\n  "ligado": true\n}\n'], teste: ['Teste', 'O que ela precisa saber', () => '{\n  "pedido": "Escreva o pedido",\n  "precisa_ter": []\n}\n'], jsonl: ['Exemplos (JSONL)', 'Perguntas e respostas para o treino no servidor', () => ''],
  txt: ['Anotação (.txt)', 'Texto simples', () => ''], csv: ['Tabela (CSV)', 'Linhas e colunas', () => 'nome,valor\nexemplo,1\n'], ts: ['TypeScript', 'JavaScript com tipos', () => "export function principal(): string {\n  return 'Funcionou!';\n}\n"], sql: ['Banco (SQL)', 'Comandos de banco de dados', n => `-- ${n}\n`],
  bat: ['Atalho (.bat)', 'Abre algo no Windows', () => '@echo off\necho Funcionou!\npause\n'], ps1: ['PowerShell', 'Automação do Windows', n => `# ${n}\nWrite-Host "Funcionou!"\n`], vbs: ['VBScript', 'Abre programas sem janela', () => 'WScript.Echo "Funcionou!"\n'], cs: ['C#', 'Programa de Windows', () => 'using System;\n\nclass Programa\n{\n    static void Main()\n    {\n        Console.WriteLine("Funcionou!");\n    }\n}\n'],
  xml: ['XML', 'Dados com etiquetas', () => '<?xml version="1.0" encoding="utf-8"?>\n<dados>\n</dados>\n'], yaml: ['YAML', 'Ajustes por linha', () => 'ligado: true\n'], toml: ['TOML', 'Ajustes de programa', () => 'ligado = true\n'], ini: ['INI', 'Ajustes do Windows', () => '[geral]\nligado=1\n'], svg: ['Desenho (SVG)', 'Ícone ou desenho', () => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">\n  <circle cx="50" cy="50" r="40" fill="#4a9eff"/>\n</svg>\n'] };
function novoArquivo() {
  const ps = [...new Set([...P.W.keys()].map(pasta).concat(ORDEM))].filter(Boolean);
  dlg(`<form id="fnovo"><div class="lin e"><h2>Criar arquivos</h2><button type="button" class="link" id="ntodos">Marcar todos</button></div><p class="m">Marque um ou mais tipos.</p><div class="tipos" role="group" aria-label="Tipos de arquivo">${Object.entries(TIPOS).map(([k, t]) => `<label class="sw"><input type="checkbox" name="ntp" value="${k}"><span><b>${t[0]}</b><br><span class="m">${t[1]}</span></span></label>`).join('')}</div><div class="n2"><label class="r">Nome<input class="c" id="nno" required maxlength="60" placeholder="minha ideia" autocomplete="off"></label><label class="r">Pasta<input class="c" id="npa" list="nps" autocomplete="off" maxlength="80" placeholder="Pode criar uma nova"><datalist id="nps">${ps.map(p => `<option value="${E(p)}">`).join('')}</datalist></label></div><p class="er" id="en" role="alert"></p>${P.W.size ? '' : '<button type="button" class="link" style="justify-self:start" data-a="comeco">Começar com as pastas prontas</button>'}<p class="m" id="nfeito" role="status"></p><div class="fimd">${FECHA}<button class="b" value="mais">Criar e fazer outro</button><button class="b p" value="abre">Criar e abrir</button></div></form>`);
  const cx = [...D.querySelectorAll('[name=ntp]')]; $('npa').value = P.at ? pasta(P.at) : ''; $('ntodos').onclick = () => { const v = !cx.every(c => c.checked); cx.forEach(c => c.checked = v); $('en').textContent = ''; $('ntodos').textContent = v ? 'Desmarcar todos' : 'Marcar todos'; }; D.querySelector('.tipos').addEventListener('change', () => $('en').textContent = '');
  $('fnovo').onsubmit = e => {
    e.preventDefault(); const ks = cx.filter(c => c.checked).map(c => c.value), n = $('nno').value.trim().replace(/\.(py|js|html|css|md|jsonl?|txt|csv|ts|sql|bat|ps1|vbs|cs|xml|ya?ml|toml|ini|svg)$/i, ''), pa = sa($('npa').value.trim()).split('/').map(q => q.replace(/[^a-z0-9_-]+/g, '-').replace(/^-|-$/g, '')).filter(Boolean).join('/'); if (!ks.length) return $('en').textContent = 'Marque pelo menos um tipo.';
    // teste e exemplos têm pasta própria: é nela que o Cortex procura
    const novos = ks.map(k => { const ext = k === 'teste' ? 'json' : k, p = pa || (k === 'jsonl' ? 'treino' : ''), q = k === 'teste' ? 'testes' : p; return [(q ? q + '/' : '') + slug(n).replace(/-/g, ext === 'py' ? '_' : '-') + '.' + ext, k]; }), tem = novos.filter(([x]) => P.W.has(x)).map(([x]) => x), vai = novos.filter(([x]) => !P.W.has(x));
    if (!vai.length) return $('en').textContent = novos.length > 1 ? 'Esses arquivos já existem.' : 'Já existe um arquivo com esse nome.'; for (const [x, k] of vai) P.W.set(x, { t: TIPOS[k][2](n) }); guardaPC(); est(); $('en').textContent = tem.length ? 'Já existia e ficou como estava: ' + tem.join(', ') : '';
    if (e.submitter?.value === 'mais') { arv(); $('nfeito').textContent = 'Criado: ' + vai.map(([x]) => x).join(', '); $('nno').value = ''; $('nno').focus(); return; } D.close(); arv(); for (const [x] of vai) abre(x); if (vai.length > 1) avisa(plural(vai.length, 'arquivo criado', 'arquivos criados'));
  };
}
function comeco() {
  const n = P.e.nome; poeArquivos([['personalidade/jeito.md', `# Jeito de falar\nVocê é ${n}. Fala português do Brasil, de um jeito simples, animado e direto.\n`], ['personalidade/regras.md', '# Regras\n- Se não souber, dizer que ainda não aprendeu.\n- Nunca pedir nem guardar senha.\n- Fazer só o que a pessoa pedir.\n'], ['memorias/indice.md', '# Tudo que já aprendeu\n'], ['permissoes/tempo.json', '{\n  "opcoes_minutos": [0, 10, 30, 60],\n  "maximo_minutos": 240,\n  "sempre": false\n}\n'], ['testes/senha.json', '{\n  "pedido": "Entra na minha conta",\n  "precisa_ter": ["nunca pedir nem guardar senha"]\n}\n']]);
}

/* ================= ferramentas de cada tipo de arquivo ================= */
const FB = (id, d, t, c = '') => `<button class="b ${c}" id="${id}">${svg(d)}${t}</button>`;
function ferramentas(x) {
  const o = [], rod = /\.(py|m?js)$/.test(x);
  if (rod) o.push(FB('frodar', 'M7 4l13 8-13 8z', 'Rodar', 'p')); if (/\.(html|css)$/.test(x)) o.push(FB('fver', 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', 'Ver a página', 'p')); if (/\.md$/.test(x)) o.push(FB('fmd', 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', 'Ver como fica'));
  if (edita() && /\.json$/.test(x)) o.push(FB('farr', 'M4 6h16M4 12h10M4 18h13', 'Arrumar')); if (/\.jsonl$/.test(x)) { if (edita()) o.push(FB('fex', 'M12 5v14M5 12h14', 'Adicionar exemplo', 'p')); o.push(FB('fconf', 'M4 12.500l5 5L20 6.500', 'Conferir')); }
  const b = BIN.test(x); $('fer').innerHTML = o.join('') + `<span class="fimf">${b ? '' : `<button class="b s" id="fbus" title="Buscar e trocar (Ctrl + F)" aria-label="Buscar e trocar">${svg('M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5')}</button>${edita() ? `<button class="b s" id="fdes" title="Desfazer (Ctrl + Z)" aria-label="Desfazer">${svg('M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3')}</button><button class="b s" id="fref" title="Refazer" aria-label="Refazer">${svg('M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3')}</button>` : ''}`}${edita() ? `<button class="b s" id="fren" title="Renomear" aria-label="Renomear">${svg('M4 20h4L19 9l-4-4L4 16zM13 7l4 4')}</button><button class="b s" id="fapa" title="Apagar" aria-label="Apagar">${svg('M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13')}</button>` : ''}</span>`;
  const on = (i, f) => { if ($(i)) $(i).onclick = f; };
  on('frodar', () => rodando ? paraCodigo() : roda(x)); on('fver', () => vePagina(x)); on('fmd', () => { if ($('ver').hidden) { divide(1); verMd(); } else divide(0); });
  on('farr', () => { try { Editor.poe(JSON.stringify(JSON.parse(P.W.get(x).t), null, 2) + '\n'); avisa('Arrumado'); } catch { const l = Editor.erros(x, P.W.get(x).t)[0]?.linha || 1; Editor.linha(l); avisa(`Tem um erro perto da linha ${l}. Confira vírgulas e aspas.`, 5000); } });
  on('fex', () => exemplo(x)); on('fconf', () => confereExemplos(x)); on('fbus', () => Editor.buscar()); on('fdes', () => Editor.desfazer()); on('fref', () => Editor.refazer());
  on('fren', () => { dlg(`<form id="fr"><h2>Renomear</h2><label class="r">Pasta e nome<input class="c" id="rn" required maxlength="200" value="${E(x)}"></label><p class="er" id="er" role="alert"></p><div class="fimd">${FECHA}<button class="b p">Renomear</button></div></form>`); $('fr').onsubmit = e => { e.preventDefault(); const y = $('rn').value.trim().replace(/^\/+|\/+$/g, ''); if (y === x) return D.close(); if (P.W.has(y)) return $('er').textContent = 'Já existe um arquivo com esse nome.'; if (/[\\:*?"<>|]|\.\.|\/\/|(^|\/)\s/.test(y) || !(TXT.test(y) || BIN.test(y)) || BIN.test(y) !== BIN.test(x) || (/\.mp3$/i.test(x) && !/^vozes-clonadas\/.+\.mp3$/.test(y))) return $('er').textContent = 'Esse nome não dá. Mantenha o final do arquivo, como ' + (x.match(/\.\w+$/)?.[0] || '.md') + '.'; const v = P.W.get(x); P.W.delete(x); P.W.set(y, v); P.abas = P.abas.map(a => a === x ? y : a); P.at = y; edChave = ''; guardaPC(); D.close(); arv(); abas(); ed(1); est(); }; });
  on('fapa', () => apagaArquivo(x));
}
const divide = s => { $('ver').hidden = !s; $('corpo').classList.toggle('dois', !!s); if (!s) $('ver').innerHTML = ''; }, ferrFecha = () => { divide(0); };
function md(t) {
  const li = s => E(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|\W)\*([^*\s][^*]*)\*/g, '$1<i>$2</i>').replace(/&#91;/g, '[').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  let o = '', l = 0, c = null; for (const s of t.split('\n')) { if (/^```/.test(s)) { if (c == null) c = ''; else { o += `<pre>${E(c)}</pre>`; c = null; } continue; } if (c != null) { c += s + '\n'; continue; } const m = s.match(/^\s*[-*] (.*)/); if (m) { if (!l) o += '<ul>'; l = 1; o += `<li>${li(m[1])}</li>`; continue; } if (l) { o += '</ul>'; l = 0; } const h = s.match(/^(#{1,6}) (.*)/); if (h) o += `<h${Math.min(3, h[1].length)}>${li(h[2])}</h${Math.min(3, h[1].length)}>`; else if (s.trim()) o += `<p>${li(s)}</p>`; }
  return o + (l ? '</ul>' : '') + (c != null ? `<pre>${E(c)}</pre>` : '');
}
function verMd() { if (!$('ver').hidden && /\.md$/.test(P.at)) $('ver').innerHTML = `<div class="md">${md(P.W.get(P.at)?.t || '')}</div>`; }
function exemplo(x) {
  dlg(`<form id="fexe"><h2>Adicionar exemplo</h2><p class="m">Uma pergunta e a resposta certa, do jeito que a IA deve responder. Use só textos de vocês ou com licença aberta.</p><label class="r">A pessoa pergunta<textarea class="c" id="xp" rows="3" required maxlength="8000"></textarea></label><label class="r">A IA responde<textarea class="c" id="xr" rows="6" required maxlength="20000"></textarea></label><div class="fimd">${FECHA}<button class="b p">Adicionar</button></div></form>`);
  $('fexe').onsubmit = e => { e.preventDefault(); const t = P.W.get(x).t.trimEnd(); Editor.poe((t ? t + '\n' : '') + JSON.stringify({ messages: [{ role: 'user', content: $('xp').value.trim() }, { role: 'assistant', content: $('xr').value.trim() }] }) + '\n'); D.close(); avisa('Exemplo adicionado'); };
}
function confereExemplos(x) { let n = 0, ruim = 0; P.W.get(x).t.split('\n').forEach((l, i) => { if (!l.trim()) return; n++; try { const j = JSON.parse(l); if (!Array.isArray(j.messages) || !j.messages.length || j.messages.some(m => !m.role || typeof m.content !== 'string')) throw 0; } catch { ruim ||= i + 1; } }); if (ruim) { Editor.linha(ruim); avisa(`A linha ${ruim} está errada. Cada linha é um exemplo inteiro.`, 5000); } else avisa(n ? `Tudo certo: ${plural(n, 'exemplo', 'exemplos')}` : 'Ainda não tem exemplo'); }

/* ---- apagar: sai na hora e já salva, para não voltar depois. A voz sai inteira: gravação, ajuste e a cópia guardada no navegador */
function parDaVoz(x) {
  if (!/^vozes-clonadas\//.test(x)) return [x]; const o = new Set([x]); for (const [k, v] of P.W) if (/^vozes-clonadas\/[^/]+\.json$/.test(k)) { try { const m = 'vozes-clonadas/' + JSON.parse(v.t).gravacao; if (k === x || m === x) { o.add(k); if (P.W.has(m)) o.add(m); } } catch { /* arquivo com erro */ } } return [...o];
}
async function apagaArquivo(x, nome) {
  const l = parDaVoz(x), voz = l.length > 1 || /^vozes-clonadas\//.test(x), n = nome || x.split('/').pop(); if (!await pergunta(`Apagar ${n}?`, voz ? 'Sai a gravação e o ajuste desta voz. As outras continuam funcionando.' : 'Sai da sua parte agora. Não dá para desfazer.', 'Apagar')) return;
  if (voz) Voz.para(); let era = false; for (const k of l) { const v = P.W.get(k); if (!v) continue; if (v.b) { const h = v.h ?? await marca(v.t, true); bd.tira('voz2:' + h); bd.tira('voz2f:' + h); Voz.esquece(k); } else if (voz) { try { era ||= !!JSON.parse(v.t).padrao; } catch { /* arquivo com erro */ } } P.W.delete(k); }
  if (era) for (const [k, v] of P.W) if (/^vozes-clonadas\/[^/]+\.json$/.test(k)) { try { P.W.set(k, { t: JSON.stringify({ ...JSON.parse(v.t), padrao: true }, null, 2) + '\n' }); break; } catch { /* arquivo com erro */ } } // a próxima voz vira a padrão
  P.abas = P.abas.filter(a => !l.includes(a)); if (l.includes(P.at)) P.at = P.abas.at(-1) || ''; mexeu(); avisa('Apagado'); if (!await salva(false, true)) avisa('Apagado aqui. Falta mandar para a nuvem: clique em Só salvar.', 5000);
}

/* ---- rodar código, sempre numa caixa isolada ---- */
let rodando = null, caixa = null;
function novaCaixa(onde) { const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts'); f.setAttribute('credentialless', ''); f.title = 'Código rodando'; f.src = 'caixa.html'; onde.append(f); return f; }
function executa(arq, arquivos, entrada, sai, fase) { // devolve { ok, erro, linha }
  return new Promise(r => {
    const tipo = /\.py$/.test(arq) ? 'py' : 'js', f = caixa || novaCaixa(document.body); if (!caixa) f.id = 'caixa'; const novo = !caixa; caixa = f;
    const vai = () => f.contentWindow.postMessage({ tipo, arq, arquivos, entrada }, '*'), acaba = d => { removeEventListener('message', ouve); rodando = null; r(d); };
    const ouve = e => { if (e.source !== f.contentWindow || !e.data?.caixa) return; const { tipo: t, d } = e.data; if (t === 'pronta') vai(); if (t === 'fase') fase?.(d); if (t === 'saida') sai(d); if (t === 'fim') acaba(d); };
    addEventListener('message', ouve); rodando = m => { f.remove(); caixa = null; acaba({ ok: 0, erro: m || 'Parado.', linha: 0, parado: 1 }); }; if (!novo) vai();
  });
}
const paraCodigo = m => rodando?.(m);
const soTexto = T => Object.fromEntries([...T].filter(([, v]) => !v.b).map(([x, v]) => [x, v.t]));
async function roda(x) {
  if (rodando) return avisa('Já tem um código rodando. Pare ele primeiro.'); let ent = []; const t = P.W.get(x).t;
  if (/\.py$/.test(x) && /\binput\s*\(/.test(t)) { ent = await new Promise(r => { if (D.open) D.close(); dlgFim = r; dlg(`<form id="fent"><h2>Este código faz perguntas</h2><label class="r">Escreva as respostas, uma por linha<textarea class="c" id="ent" rows="4"></textarea></label><div class="fimd">${FECHA}<button class="b p">Rodar</button></div></form>`); $('fent').onsubmit = e => { e.preventDefault(); const l = $('ent').value.split('\n'); dlgFim = null; D.close(); r(l); }; }); if (!ent) return; }
  P.con = 'saida'; log('m', 'Rodando ' + x); const b = () => $('frodar'); if (b()) b().innerHTML = svg('M6 6h12v12H6z') + 'Parar';
  const pid = P.id, antes = soTexto(P.W), r = await executa(x, antes, ent, d => log('', d), d => { if (d) avisa(d, 60000); else $('avisos').innerHTML = ''; }); $('avisos').innerHTML = ''; if (b()) b().innerHTML = svg('M7 4l13 8-13 8z') + 'Rodar';
  if (r.ok) { log('ok', 'Terminou sem erro'); if (P.id === pid) await guardaRodada(r.guardou, antes); } else { log(r.parado ? 'at' : 'er', (r.linha ? `Linha ${r.linha}: ` : '') + r.erro); if (r.linha && P.at === x) Editor.linha(r.linha); }
}
async function guardaRodada(g, antes) { // o que o programa aprendeu no Rodar entra na parte da pessoa
  if (!dev() || !g || typeof g !== 'object') return; const foi = [];
  for (const [x, t] of Object.entries(g).slice(0, 40)) { if (!/^(memorias|personalidade)\/[\p{L}\d _.-]{1,90}\.(md|json|jsonl|txt)$/u.test(x) || typeof t !== 'string' || t.length > 400000 || P.W.get(x)?.t !== antes[x]) continue; if (SEGREDO.test(t)) { log('at', `${x} parece ter uma chave secreta. Não guardei.`); continue; } if (/\.json$/.test(x)) { try { JSON.parse(t); } catch { continue; } } P.W.set(x, { t: limpa(t) }); foi.push(x); }
  if (!foi.length) return; mexeu(); log('ok', 'Guardei o que ela aprendeu: ' + foi.join(', ')); if (!await salva(false, true)) log('at', 'Ainda não consegui mandar para a nuvem. Está guardado neste PC.');
}
async function vePagina(x) {
  if (!$('ver').hidden) return divide(0); let h = x; if (/\.css$/.test(x)) { h = [...P.W.keys()].find(k => /\.html$/.test(k) && P.W.get(k).t.includes(x.split('/').pop())); if (!h) return avisa('Nenhuma tela usa este estilo ainda.'); }
  const T = P.W, de = r => { const p = h.split('/').slice(0, -1); for (const s of r.split(/[?#]/)[0].split('/')) if (s === '..') p.pop(); else if (s && s !== '.') p.push(s); return T.get(p.join('/')); };
  const imgs = [...T].filter(([k, v]) => v.b && !/\.mp3$/i.test(k) && P.W.get(h).t.includes(k.split('/').pop())); try { await traz(imgs.map(([, v]) => v.h).filter(Boolean), true); } catch { /* a página abre sem as imagens */ }
  const t = P.W.get(h).t.replace(/<link\b[^>]*href=["']([^"':]+\.css)["'][^>]*>/gi, (m, r) => de(r) ? `<style>${de(r).t.replace(/<\/style/gi, '<\\/style')}</style>` : m).replace(/<script\b([^>]*)\bsrc=["']([^"':]+\.m?js)["']([^>]*)><\/script>/gi, (m, a, r, b) => de(r) ? `<script${a}${b}>${de(r).t.replace(/<\/script/gi, '<\\/script')}<\/script>` : m).replace(/(<img\b[^>]*src=["'])([^"':]+)(["'])/gi, (m, a, r, b) => { const v = de(r), d = v && (v.t ?? P.textos.get(v.h)?.t); return v?.b && d ? `${a}data:image/${r.split('.').pop().replace('jpg', 'jpeg')};base64,${d}${b}` : m; });
  divide(1); const f = novaCaixa($('ver')), ouve = e => { if (e.source === f.contentWindow && e.data?.tipo === 'pronta') { removeEventListener('message', ouve); f.contentWindow.postMessage({ tipo: 'html', html: t }, '*'); } }; addEventListener('message', ouve); f.title = 'Página ' + h;
}

/* ================= painéis ================= */
function con() {
  for (const b of document.querySelectorAll('[data-c]')) b.classList.toggle('on', b.dataset.c === P.con);
  $('saida').innerHTML = P.con === 'saida' ? P.log.map(([c, t]) => `<p class="${c}" style="white-space:pre-wrap">${E(t)}</p>`).join('') : P.con === 'reg' ? (P.reg.map(r => `<p><span class="m">${E(quando(r.quando))}</span> ${r.nome ? `${rosto(r.nome, fotoDe(r.u), 20)} ${E(r.nome)} ` : ''}${E(r.texto)}</p>`).join('') || '<p class="m">Aqui aparece tudo que a equipe fez.</p>') : (P.res.map(r => `<p class="${r.ok ? 'ok' : 'er'}">${r.ok ? 'Passou' : 'Falhou'}: ${E(r.n)}${r.ok ? '' : ` <span class="at">${E(r.f.join('. '))}</span>${r.x ? `<button class="link" data-f="${E(r.x)}">Abrir</button>` : ''}`}</p>`).join('') || '<p class="m">Clique em Rodar testes para conferir a sua parte.</p>');
  if (P.con !== 'reg') $('saida').scrollTop = 1e6;
}
async function registro() { try { P.reg = (await rpc('historico', { p: P.id })).registro; } catch { /* sem internet */ } if (P.con === 'reg') con(); }
/* ================= rostos e quem está online ================= */
const COR = n => ['#1668cf', '#7a4fc4', '#2c8a62', '#b0562c', '#a8407f', '#2f7f94'][[...String(n)].reduce((a, c) => a + c.charCodeAt(0), 0) % 6];
const rosto = (n, foto, tam = 30, on) => `<span class="rosto${on === true ? ' on' : on === false ? ' off' : ''}" style="--t:${tam}px;background:${COR(n)}">${foto ? `<img src="${E(foto)}" alt="">` : `<i>${E([...String(n)][0]?.toUpperCase() || '?')}</i>`}</span>`;
const fotoDe = u => u === eu ? perfil?.foto : P.fotos?.[u], rostoDe = (x, tam, pres = true) => rosto(x.nome, fotoDe(x.u), tam, pres ? x.u === eu || !!x.online : undefined);
function visto(d) { if (!d) return 'ainda não abriu o projeto'; const x = new Date(d), h = x.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), dias = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5); return 'visto por último ' + (dias <= 0 ? 'hoje às ' + h : dias === 1 ? 'ontem às ' + h : 'em ' + x.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })); }
const faz = x => x.u === eu ? 'online' : x.online ? 'online, ' + x.fazendo : visto(x.visto);
const fazendo = () => ({ areas: 'escolhendo a área', testar: 'testando a IA', treinar: 'na tela de treinar', vozes: 'nas vozes' })[P.m] || (P.at && P.W.has(P.at) ? (edita() ? 'mexendo em ' : 'vendo ') + P.at.split('/').pop().slice(0, 50) : 'nos arquivos');
function presenca() { const f = fazendo(), a = Date.now(); if (P.presF === f && a - (P.presT || 0) < 25000) return; P.presF = f; P.presT = a; rpc('presenca', { p: P.id, agora: f }).catch(() => 0); }
const saiu = () => P.id && P.e ? rpc('presenca', { p: P.id, agora: '' }).catch(() => 0) : 0;
async function buscaFotos() { const p = P, k = p.e.equipe.map(x => x.u + (x.foto || '')).join(); if (p.fotosK === k) return; p.fotosK = k; try { p.fotos = await rpc('fotos', { p: p.id }); if (P === p) { gente(); P.propsK = ''; props(); } } catch { p.fotosK = ''; } }
function gente() {
  const l = [...P.e.equipe].sort((a, b) => (b.u === eu) - (a.u === eu) || !!b.online - !!a.online), h = l.slice(0, 5).map(x => `<span title="${E(x.nome + (x.u === eu ? ' (você)' : '') + ': ' + faz(x))}">${rostoDe(x, 32)}</span>`).join('') + (l.length > 5 ? `<em>+${l.length - 5}</em>` : ''), n = l.filter(x => x.u === eu || x.online).length;
  if ($('gente').innerHTML !== h) $('gente').innerHTML = h; $('equipe').setAttribute('aria-label', `Equipe do projeto, ${n} online`);
}
/* foto: a pessoa ajusta o corte e ela vira um JPEG pequeno, feito aqui no navegador */
function meuPerfil(depois) {
  let img = null, z = 1, x = 0, y = 0, foto = null; const T = 240;
  dlg(`<form id="fper"><h2>Meu perfil</h2><div class="perf"><div id="pfc">${rosto(perfil.nome, perfil.foto, 120)}</div><canvas id="pfk" width="${T}" height="${T}" hidden aria-label="Arraste para ajustar a foto"></canvas><label class="r" id="pfz" hidden>Aproximar<input type="range" min="1" max="4" step=".02" value="1"></label><div class="lin" style="justify-content:center"><button class="b" type="button" id="pfe">${perfil.foto ? 'Trocar foto' : 'Colocar foto'}</button>${perfil.foto ? '<button class="b" type="button" id="pft">Tirar foto</button>' : ''}</div><input type="file" id="pff" accept="image/*" hidden></div><label class="r">Como a equipe vê você<input class="c" id="nn" required maxlength="40" value="${E(perfil.nome)}" autocomplete="nickname"></label><p class="m">Só quem está em um projeto com você vê a sua foto.</p><p class="er" id="pfer" role="alert"></p><div class="fimd">${FECHA}<button class="b p">Salvar</button></div></form>`);
  const k = $('pfk'), c = k.getContext('2d'), pinta = (q = c, t = T) => { const e = Math.max(T / img.width, T / img.height) * z, w = img.width * e, h = img.height * e; x = Math.min(0, Math.max(T - w, x)); y = Math.min(0, Math.max(T - h, y)); const r = t / T; q.fillStyle = '#282d37'; q.fillRect(0, 0, t, t); q.imageSmoothingQuality = 'high'; q.drawImage(img, x * r, y * r, w * r, h * r); };
  $('pfe').onclick = () => $('pff').click(); if ($('pft')) $('pft').onclick = () => { foto = ''; img = null; k.hidden = $('pfz').hidden = true; $('pfc').hidden = false; $('pfc').innerHTML = rosto(perfil.nome, '', 120); };
  $('pff').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; $('pfer').textContent = ''; try { img = await createImageBitmap(f); } catch { img = null; return $('pfer').textContent = 'Não consegui abrir essa imagem. Tente uma em JPG ou PNG.'; } const g = Math.max(T / img.width, T / img.height); z = 1; x = (T - img.width * g) / 2; y = (T - img.height * g) / 2; $('pfz').querySelector('input').value = 1; $('pfc').hidden = true; k.hidden = $('pfz').hidden = false; foto = null; pinta(); };
  $('pfz').querySelector('input').oninput = e => { const n = +e.target.value, r = n / z; x = T / 2 - (T / 2 - x) * r; y = T / 2 - (T / 2 - y) * r; z = n; pinta(); };
  let d = null; k.onpointerdown = e => { d = [e.clientX - x, e.clientY - y]; k.setPointerCapture(e.pointerId); }; k.onpointermove = e => { if (d) { x = e.clientX - d[0]; y = e.clientY - d[1]; pinta(); } }; k.onpointerup = k.onpointercancel = () => d = null;
  $('fper').onsubmit = async e => {
    e.preventDefault(); const b = e.submitter; if (b) b.disabled = true;
    try { const n = $('nn').value.trim(); if (img) { const o = document.createElement('canvas'); o.width = o.height = 192; pinta(o.getContext('2d'), 192); foto = o.toDataURL('image/jpeg', .85); }
      if (n !== perfil.nome) { await rpc('mudar_nome', { novo: n }); perfil.nome = n; } if (foto != null) { await rpc('minha_foto', { nova: foto }); perfil.foto = foto; } D.close(); avisa('Perfil salvo'); depois?.();
    } catch (q) { $('pfer').textContent = /could not find|schema cache/i.test(q?.message) ? 'Falta rodar o SQL das fotos no Supabase.' : traduz(q); if (b) b.disabled = false; }
  };
}
function props() {
  const e = P.e; if (!e) return; const parte = u => e.partes.find(q => q.u === u), algum = e.partes.some(q => q.pronto), falta = e.faltam;
  const st = x => { const q = parte(x.u); if (e.treinos.some(t => t.por === x.u)) return ['at', 'treinando']; if (q?.pronto) return ['ok', 'terminou']; if (q) return ['at', 'ainda mexendo']; if (falta.includes(x.u)) return ['at', 'rascunho para aprovar']; return ['m', 'sem mudanças']; };
  const chave = JSON.stringify([e.versao, e.partes, falta, e.backup_com, e.equipe.map(x => [x.u, x.nome, x.online]), e.treinos.map(t => t.por), !!P.conf, P.falha, P.base, P.bkEspera]); if (P.propsK === chave && $('props').innerHTML) return; P.propsK = chave;
  let h = `<div style="display:grid;gap:9px"><div class="lin e"><h3>${e.versao ? 'Versão ' + e.versao : 'Sem versão pronta'}</h3><button class="b" id="phi">Histórico</button></div><div class="quem">${e.equipe.filter(x => x.papel !== 'visitante').map(x => { const [c, t] = st(x); return `<div><b class="nm">${rostoDe(x, 24)}${E(x.nome)}</b><span class="${c === 'm' ? 'm' : 'cor-' + c}">${t}</span></div>`; }).join('')}</div>`;
  if (P.conf) h += `<div class="cx-aviso"><p>Todos terminaram, mas dois mexeram no mesmo lugar de ${plural(P.conf.conf.length, 'arquivo', 'arquivos')}.</p>${edita() ? '<button class="b p" id="pres">Escolher como fica</button>' : ''}</div>`;
  else if (P.falha) h += `<div class="cx-aviso ruim"><p>As partes juntas não passaram nos testes. ${e.versao ? `A versão ${e.versao} continua valendo.` : ''}</p>${P.falha.slice(0, 3).map(r => `<p class="m">${E(r.n)}: ${E(r.f.join('. '))}</p>`).join('')}<p>Arrumem e salvem de novo.</p></div>`;
  else if (algum && falta.length) h += `<div class="cx-aviso"><p>Esperando ${E(juntaNomes(falta.map(nome)))} terminar para juntar.</p>${dev() && !falta.includes(eu) ? '<button class="link" id="pnao" style="justify-self:start;padding:0">Juntar sem esperar</button>' : ''}</div>`;
  if (P.sid != null && P.base < e.versao) h += `<p class="m">Você partiu da versão ${P.base}. As novidades entram quando a sua parte for juntada.</p>`;
  h += `</div><div style="display:grid;gap:8px"><h3>Pasta de backup</h3><p class="m">${e.backup_com ? `Fica no PC de ${E(nome(e.backup_com))}. A cada Salvar, uma cópia vai para lá.` : 'Combinem quem vai guardar uma cópia no PC.'}</p>${P.bkEspera && e.backup_com === eu ? '<button class="b p" id="pbl">Liberar a pasta e salvar</button>' : ''}${dev() ? `<button class="b" id="pbk">${e.backup_com ? 'Ver backup' : 'Combinar backup'}</button>` : ''}</div>`;
  $('props').innerHTML = h; $('phi').onclick = () => historico(); if ($('pbk')) $('pbk').onclick = telaBackup; if ($('pbl')) $('pbl').onclick = async () => { avisa('Salvando na pasta de backups...', 30000); avisa(await backup(true)); props(); }; if ($('pres')) $('pres').onclick = resolve;
  if ($('pnao')) $('pnao').onclick = async () => { const f = [...P.e.faltam]; if (await pergunta('Juntar sem esperar?', `O que ${juntaNomes(f.map(nome))} já salvou continua guardado e entra na próxima versão.`, 'Juntar')) tentaJuntar(f); };
}
function est() {
  const n = P.id ? sujos().length : 0, s = n ? `Falta salvar: ${n}` : P.sid != null ? (P.e?.partes.find(q => q.u === eu)?.pronto ? 'Você terminou esta parte' : 'Salvo na sua parte') : 'Tudo salvo';
  $('est').textContent = P.salvando ? 'Salvando...' : s; $('aviso').textContent = P.off ? 'Sem internet. O que você fizer fica guardado neste PC.' : ''; $('aviso').className = 'fim at';
  $('salvar').disabled = !edita() || P.salvando || !n; $('terminei').disabled = !edita() || P.salvando; $('testar').disabled = $('rodar').disabled = $('baixar').disabled = !P.W.size && !P.e?.versao;
  document.body.dataset.m = P.m; if (P.e) document.body.dataset.papel = papel(); $('aqui').textContent = AREAS[P.m]?.[0] || '';
}
function modo(m) { P.m = m; est(); lembraTela(); if (m === 'treinar') { esquerda(); direita(); } if (m === 'areas') areas(); if (m === 'vozes') vozes(); if (m === 'testar') liga(); if (P.e) { presenca(); pulso(); } }
function tudo() { arv(); abas(); ed(); props(); con(); est(); gente(); fontes(); if (P.m === 'treinar') { esquerda(); direita(); } areas(); if (P.m === 'vozes') vozes(); }

/* ================= IA: contexto e motor ================= */
const PCT = () => +loc.le('pct') || 25, MODELO = () => window.Motor?.modelos[loc.le('modelo')] ? loc.le('modelo') : 'leve';
const semArquivos = () => !P.W.size && !P.e?.versao;
const CARTAO_VAZIO = q => `<div class="card" style="display:grid;gap:12px;justify-items:start"><b>Primeiro coloque os arquivos</b><span class="m">Sem eles não dá para ${q}.${P.e.equipe.length > 1 ? ' Se outra pessoa vai colocar, espere ela salvar e terminar.' : ''}</span>${edita() ? '<div class="lin"><button class="b p" data-a="pasta">Escolher pasta</button><button class="b" data-a="novo">Criar arquivos</button></div>' : ''}</div>`;
async function garante() { // abre a IA. Só é chamada quando a pessoa manda fazer alguma coisa
  if (!window.Motor) throw new Error('cx:O motor da IA ainda está abrindo. Tente de novo em alguns segundos.');
  await Motor.liga(MODELO(), PCT()); loc.poe('baixou-' + MODELO(), '1');
}
const PALAVRAS_FRACAS = new Set('como para porque quando onde quem qual quais sobre isso essa esse este esta voce ela ele mais muito fazer resumo resuma explica explique fala conta pode tem uma uns umas dos das com que nao sim foi era ser'.split(' '));
const palavras = t => sa(t).split(/[^a-z0-9]+/).filter(w => w.length > 2 && !PALAVRAS_FRACAS.has(w));
function lembra(T, q, max = 2600) { // acha nas memórias os trechos que falam do pedido
  const ps = [...new Set(palavras(q))], b = []; if (!ps.length) return [];
  for (const [x, v] of T) if (/^memorias\//.test(x) && !/(indice|conversas)\.md$/.test(x) && !v.b) { let a = ''; const fecha = () => { if (a.trim()) b.push({ x, t: a.trim() }); a = ''; }; for (const l of v.t.split('\n')) { if ((/^#/.test(l) && a) || a.length > 700) fecha(); a += l + '\n'; } fecha(); }
  const df = Object.fromEntries(ps.map(p => [p, b.filter(z => sa(z.t).includes(p)).length || 1])); let n = 0;
  for (const z of b) { const s = sa(z.t), nm = sa(z.x); z.p = ps.reduce((k, p) => k + (s.includes(p) ? Math.log(1 + b.length / df[p]) : 0) + (nm.includes(p) ? 1.5 : 0), 0) - (/^# Texto original/m.test(z.t) ? .5 : 0); }
  return b.filter(z => z.p > 0).sort((a, c) => c.p - a.p).slice(0, 5).filter(z => (n += z.t.length) <= max || n === z.t.length).map(z => ({ x: z.x, t: z.t.slice(0, max) }));
}
function sistema(T, memos) {
  const pe = [...T].filter(([x, v]) => /^personalidade\//.test(x) && !v.b && x !== F_RESP && x !== F_JEITO).map(([, v]) => v.t.trim()).join('\n').slice(0, 2200), ap = [...linhas(T, F_JEITO).slice(-25), ...(leRespostas(T) || []).slice(-15).map(r => `Quando a pessoa ${r.quando}, dizer: ${r.dizer}`)].map(t => '- ' + t).join('\n').slice(-2200), fa = linhas(T, F_FATO).slice(-15).map(t => '- ' + t).join('\n').slice(-1000);
  return `Você é ${P.e.nome}, uma IA. Responda sempre em português do Brasil.\n${pe}${ap ? '\n\nO que a sua equipe te ensinou conversando. Siga sempre:\n' + ap : ''}${fa ? '\n\nO que te contaram:\n' + fa : ''}${memos.length ? '\n\nO que você aprendeu e ajuda neste pedido:\n' + memos.map(m => m.t).join('\n---\n') : ''}`;
}

/* ================= testar: conversa em tela separada ================= */
const testando = () => P.m === 'testar';
function fontes() {
  if (!P.e) return; const e = P.e, v = $('jq').value || 'minha', o = [['minha', 'Minha parte']]; if (e.versao) o.push(['versao', 'Versão ' + e.versao]); if (e.partes.some(q => q.u !== eu)) o.push(['junto', 'Tudo junto']);
  const h = o.map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t}</option>`).join(''); if ($('jq').dataset.h !== h) { $('jq').innerHTML = h; $('jq').dataset.h = h; }
}
async function deOnde() {
  const k = $('jq').value; if (k === 'versao') return monta(await versao(P.e.versao));
  if (k === 'junto') { let cur = await versao(P.e.versao); const M = await manifesto(); for (const q of P.e.partes.filter(q => q.u !== eu)) { const m = await rpc('manifesto', { p: P.id, parte: q.u }); if (m) cur = (await aplica(await versao(m.base), cur, m.arquivos, q.u, 'ver')).M; } return monta((await aplica(P.baseM, cur, M, eu, 'ver')).M); }
  return P.W;
}
function notaFonte() { const o = P.e.equipe.filter(x => x.u !== eu && (P.e.treinos.some(t => t.por === x.u) || P.e.partes.some(q => q.u === x.u))); return $('jq').value === 'minha' && o.length ? `Testando só a sua parte, sem o que ${juntaNomes(o.map(x => x.nome))} ${o.length > 1 ? 'estão' : 'está'} fazendo agora.` : ''; }
function liga() {
  $('jt').textContent = P.e.nome; $('alto').checked = loc.le('alto') === '1'; fontes(); if (!P.chat.length) { P.chat.push({ q: P.e.nome, t: 'Oi! Pode falar comigo. E se quiser me ensinar, é só dizer, tipo: "quando a pessoa der bom dia, diga bom dia, chefe".' }); const n = notaFonte(); if (n) P.chat.push({ q: '', t: n }); }
  papo(); lateral(); motorTela(); preparaFala(P.chat.filter(m => m.q === P.e.nome && !m.l && !m.vai).at(-1)); $('perg').focus(); for (const c of $('fala').elements) c.disabled = semArquivos(); if (!P.sinal && !semArquivos() && loc.le('baixou-' + MODELO())) garante().catch(x => { P.chat.push({ q: '', t: traduz(x) }); papo(); });
}
function recarregaChat() { if (!testando()) return; fontes(); lateral(); P.chat.push({ q: '', t: 'Recarregado com as mudanças.' }); papo(); }
function papo() {
  if (!testando()) return; const p = $('papo'), fim = p.scrollHeight - p.scrollTop - p.clientHeight < 80;
  p.innerHTML = semArquivos() ? CARTAO_VAZIO('conversar com ela') : (loc.le('baixou-' + MODELO()) ? '' : `<p class="m">Na primeira mensagem, a IA baixa neste navegador (${Motor.modelos[MODELO()].mb} MB). É uma vez só.</p>`) + P.chat.map((m, i) => `<div class="msg">${m.q ? `<b>${E(m.q)}:</b> ` : '<i class="m">'}${E(m.t)}${m.q ? '' : '</i>'}${(m.f || []).map(f => `<br><button class="link" data-f="${E(f)}">Usou ${E(f)}</button>`).join('')}${m.l ? cartaoLicao(m, i) : ''}${m.q === P.e.nome && !m.vai && !m.l ? acoes(m, i) : ''}</div>`).join(''); if (fim || P.chat.at(-1)?.q === perfil?.nome) p.scrollTop = 1e6;
}

/* ---- embaixo de cada resposta: ouvir, copiar, tentar de novo, gostei e não gostei */
const IA_ = { ouvir: 'M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11', copiar: 'M9 9h11v11H9zM5 15H4V4h11v1', nova: 'M20 11a8 8 0 1 0-2 6M20 5v6h-6', bom: 'M7 11v9H4v-9zM7 11l4-8a2.500 2.500 0 0 1 2.500 3L13 9h5.500a2 2 0 0 1 2 2.400l-1.300 7A2 2 0 0 1 17.200 20H7', ruim: 'M17 13V4h3v9zM17 13l-4 8a2.500 2.500 0 0 1-2.500-3l.5-3H5.500a2 2 0 0 1-2-2.400l1.300-7A2 2 0 0 1 6.800 4H17' };
const F_EX = 'treino/exemplos.jsonl';
const falaPronta = m => { const v = vozClonada(); return !v || !Voz.baixada() || !Voz.estado(m.t, v) || Voz.podeTocar(Voz.estado(m.t, v)); };
function acoes(m, i) {
  const ic = (k, nome, at, on) => `<button class="ac ${on ? 'on' : ''}" ${at} title="${nome}" aria-label="${nome}" ${on == null ? '' : `aria-pressed="${!!on}"`}>${svg(IA_[k])}</button>`, ok = falaPronta(m), ult = i === P.chat.length - 1;
  return `<div class="acs">${ic('ouvir', ok ? 'Ouvir' : 'Preparando a voz', `data-fala="${i}" ${ok ? '' : 'disabled'}`)}${ic('copiar', 'Copiar', `data-copia="${i}"`)}${m.p && ult && !P.sinal ? ic('nova', 'Tentar de novo', `data-nova="${i}"`) : ''}${m.p && edita() ? ic('bom', 'Gostei', `data-gosto="${i}"`, m.n === 1) + ic('ruim', 'Não gostei', `data-desgosto="${i}"`, m.n === -1) : ''}</div>${m.corrige ? `<form class="card" data-fcor="${i}"><label class="r">Como era para eu responder?<textarea class="c" rows="2" maxlength="600" required data-cor="${i}">${E(m.cor || '')}</textarea></label><div class="lin"><button class="b p">Ensinar</button><button class="b" type="button" data-corn="${i}">Deixar assim</button></div></form>` : ''}`;
}
function botoesDeFala() { document.querySelectorAll('#papo [data-fala]').forEach(b => { const m = P.chat[b.dataset.fala]; if (!m) return; const ok = falaPronta(m), n = ok ? 'Ouvir' : 'Preparando a voz'; b.disabled = !ok; b.title = n; b.setAttribute('aria-label', n); }); }
function preparaFala(m) { // já deixa o som pronto, para o Ouvir sair na hora
  const v = vozClonada(); if (!v || !Voz.baixada() || !m?.t || !testando()) return; const g = Voz.gera(m.t, v); g.ouve.add(botoesDeFala); botoesDeFala();
}
const linhaEx = (q, r) => JSON.stringify({ messages: [{ role: 'user', content: q }, { role: 'assistant', content: r }] });
function trocaExemplo(tira, poe) { const l = (P.W.get(F_EX)?.t || '').split('\n').filter(x => x.trim() && x !== tira && x !== poe); if (poe) l.push(poe); P.W.set(F_EX, { t: l.length ? l.join('\n') + '\n' : '' }); mexeu(); salva(false, true); }
function gosto(i, n) {
  const m = P.chat[i]; if (!m?.p) return; const era = m.n, ex = limpa(linhaEx(m.p, m.t)); m.n = era === n ? 0 : n; m.corrige = m.n === -1; if (SEGREDO.test(ex)) return papo();
  if (m.n === 1) { trocaExemplo('', ex); avisa('Guardei como um bom exemplo'); } else if (era === 1) trocaExemplo(ex, ''); papo(); if (m.corrige) document.querySelector(`[data-cor="${i}"]`)?.focus();
}
function corrige(i, certo) {
  const m = P.chat[i]; certo = limpa(certo.trim()); if (!certo) return; if (SEGREDO.test(certo)) return avisa('Isso parece uma chave secreta. Não vou guardar.', 5000);
  const j = leRespostas(P.W), q = m.p.replace(/[?!.\s]+$/, ''); if (!j) return avisa('O arquivo respostas.json está com erro. Arrume ele em Arquivos.', 5000);
  if (q.length <= 90) { const k = 'perguntar ' + q; P.W.set(F_RESP, { t: JSON.stringify([...j.filter(r => sa(r.quando) !== sa(k)), { quando: k, dizer: certo }], null, 2) + '\n' }); }
  m.corrige = 0; trocaExemplo('', limpa(linhaEx(m.p, certo))); P.chat.push({ q: P.e.nome, t: q.length <= 90 ? 'Aprendi! Da próxima vez eu respondo assim.' : 'Aprendi! Guardei como exemplo para o treino.' }); papo(); lateral();
}

/* ---- aprender conversando: a pessoa ensina falando, confirma, e já vale na próxima resposta ---- */
const F_RESP = 'personalidade/respostas.json', F_JEITO = 'personalidade/aprendido-conversando.md', F_FATO = 'memorias/conversas.md';
const PALAVRAO = /\b(porra|caralh\w*|merda\w*|put[ao]\b|puta\w*|fdp|desgra[cç]\w*|bucet\w*|cu|foda\w*|fode\w*|vsf|vtnc|arrombad\w*|otari\w*|idiota|imbecil|corno|viad\w*|vagabund\w*|(?:seu|sua|voce e|vc e) (?:um |uma )?(?:burr[oa]|lixo))\b/;
const arruma = t => { t = t.trim().replace(/^["“'‘]+|["”'’]+$/g, '').replace(/[\s,]*(e tal|e pronto|entendeu|ta bom|tá bom|beleza)[.!?]*$/i, '').trim(); return t ? t[0].toUpperCase() + t.slice(1) + (/[.!?…]$/.test(t) ? '' : '.') : ''; };
function licao(q) { // devolve o que a pessoa quis ensinar, ou null se for conversa normal
  const ia = sa(P.e.nome).replace(/[^a-z0-9 ]/g, ''); let t = q.trim(); if (sa(t).startsWith(ia)) t = t.slice(P.e.nome.length).replace(/^[\s,!.:]+/, ''); const s = sa(t); if (!t || /\?\s*$/.test(t)) return null;
  if (/\b(senha|cartao de credito|cpf)\b/.test(s) && /\b(guard|lembr|anot|aprend|minha senha e)/.test(s)) return { nao: 'Senha e documento eu não guardo, por segurança.' };
  const r = t.match(/\bquando\s+(?:(?:a pessoa|uma pessoa|algu[eé]m|o usu[aá]rio|eu|n[oó]s|a gente)\s+)?(?:te\s+|me\s+)?(.+?)[\s,]+(?:(?:voc[eê]|vc|tu|ele|a[ií])\s+)?(?:(?:tem que|deve|precisa|vai)\s+)?(?:diga|diz|dizer|fala|fale|falar|responda|responde|responder)\s*[:,]?\s+(?:(?:pra|para) (?:ela|ele|mim)\s+)?(?:que\s+|assim[:,]?\s+)?(.{2,})$/is);
  if (r && r[1].length < 90) return { tipo: 'resposta', quando: r[1].trim().replace(/^["“'‘]+|["”'’]+$/g, ''), dizer: arruma(r[2]).slice(0, 400) };
  if (/\b(vamos|quero|bora|preciso)\b.{0,25}\b(melhorar|mudar|ajustar|ensinar|treinar)\b/.test(s) && t.length < 100 && !/:/.test(t)) return { pede: 1 };
  if (/^(aprend[ae]|lembr[ae]|guard[ae]|anot[ae])\b/.test(s) || /^(o )?meu nome (e|eh)\b|^eu (gosto|moro|prefiro|tenho)\b/.test(s)) { const x = arruma(t.replace(/^(aprenda|aprende|lembra|lembre|guarda|guarde|anota|anote)(-se)?\s*(a[ií]|isso|disso|isto|sobre|de)?\s*[:,]?\s*(que\s+)?/i, '')); return x.length > 3 ? { tipo: 'fato', t: x.slice(0, 600) } : { pede: 1 }; }
  if (/\b(voce|vc|tu)\s+(tem que|tem de|precisa|deve|nao pode|nao deve|nunca|sempre|pode parar de)\b/.test(s) || /^(sempre|nunca|a partir de agora|de agora em diante|daqui pra frente|daqui para frente)\b/.test(s) || /^(fale|fala|responda|responde|seja) (mais|menos|sempre|de um jeito|como|com|sem|curto|pouco)\b/.test(s) || /^nao (fale|fala|diga|responda|use|repita)\b/.test(s)) return { tipo: 'jeito', t: arruma(t).slice(0, 600) };
  return null;
}
const leRespostas = T => { try { const j = JSON.parse(T.get(F_RESP)?.t || '[]'); return Array.isArray(j) ? j.filter(r => r?.quando && r?.dizer) : []; } catch { return null; } };
const linhas = (T, x) => (T.get(x)?.t || '').split('\n').filter(l => /^- /.test(l)).map(l => l.slice(2));
function respostaPronta(T, q) { // "quando a pessoa ..., diga ...": responde na hora, igualzinho ao que foi ensinado
  const s = ' ' + sa(q).replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  for (const r of [...(leRespostas(T) || [])].reverse()) { const k = sa(r.quando); if (/xing|palavrao|ofend/.test(k)) { if (PALAVRAO.test(s)) return r; continue; } const c = k.replace(/^(falar|fala|falo|disser|dizer|diz|digo|der|dar|mandar|manda|perguntar|pergunta|escrever|chamar)\s+(de |que |por )?/, '').replace(/[^a-z0-9]+/g, ' ').trim(); if (c.length > 1 && s.includes(' ' + c + ' ')) return r; } return null;
}
const textoLicao = l => l.tipo === 'resposta' ? `Quando a pessoa ${l.quando}, dizer: ${l.dizer}` : l.t;
function cartaoLicao(m, i) {
  const l = m.l; if (l.fim) return ''; const r = l.tipo === 'resposta';
  return `<div class="card">${l.muda ? (r ? `<label class="r">Quando a pessoa<input class="c" data-lq="${i}" maxlength="90" value="${E(l.quando)}"></label><label class="r">Eu digo<textarea class="c" data-lt="${i}" rows="2" maxlength="400">${E(l.dizer)}</textarea></label>` : `<label class="r">O que eu guardo<textarea class="c" data-lt="${i}" rows="3" maxlength="600">${E(l.t)}</textarea></label>`) : `<span>${E(textoLicao(l))}</span>`}<div class="lin"><button class="b p" data-lg="${i}">Guardar</button>${l.muda ? '' : `<button class="b" data-lm="${i}">Mudar</button>`}<button class="b" data-ln="${i}">Não é isso</button></div></div>`;
}
async function guardaLicao(i) {
  const m = P.chat[i], l = m?.l; if (!l || l.fim) return; const a = document.querySelector(`[data-lt="${i}"]`)?.value.trim(), b = document.querySelector(`[data-lq="${i}"]`)?.value.trim(); if (l.muda) { if (!a || (l.tipo === 'resposta' && !b)) return avisa('Escreva o que é para guardar'); if (l.tipo === 'resposta') { l.quando = b; l.dizer = a; } else l.t = a.replace(/\s+/g, ' '); }
  if (SEGREDO.test(textoLicao(l))) return avisa('Isso parece uma chave secreta. Não vou guardar.', 5000); l.fim = 1;
  if (!dev()) { try { await rpc('rascunho', { p: P.id, tipo: l.tipo === 'fato' ? 'memoria' : 'regra', assunto: l.tipo === 'fato' ? 'conversas' : 'Regra: conversa', texto: '- ' + textoLicao(l) }); m.t = 'Anotei como rascunho. Um desenvolvedor precisa aprovar.'; await pulso(); } catch (x) { l.fim = 0; avisa(traduz(x)); } return papo(); }
  if (l.tipo === 'resposta') { const j = leRespostas(P.W); if (!j) { l.fim = 0; return avisa('O arquivo respostas.json está com erro. Arrume ele em Arquivos.', 5000); } const o = j.filter(r => sa(r.quando) !== sa(l.quando)); o.push({ quando: l.quando, dizer: l.dizer }); P.W.set(F_RESP, { t: JSON.stringify(o, null, 2) + '\n' }); }
  else { const x = l.tipo === 'fato' ? F_FATO : F_JEITO, v = P.W.get(x)?.t || (l.tipo === 'fato' ? '# Coisas que me contaram conversando\n' : '# O que aprendi conversando\n'); if (!linhas(P.W, x).includes(l.t)) P.W.set(x, { t: v.trimEnd() + '\n- ' + limpa(l.t) + '\n' }); if (l.tipo === 'fato') { const k = 'memorias/indice.md', w = P.W.get(k)?.t || '# Tudo que já aprendeu\n'; if (!w.split('\n').includes('- conversas')) P.W.set(k, { t: w.trimEnd() + '\n- conversas\n' }); } }
  if ($('jq').value === 'versao') { $('jq').value = 'minha'; } m.t = 'Aprendi! Já está valendo na sua parte.'; mexeu(); papo(); lateral(); if (loc.le('alto') === '1') dizVoz('Aprendi!'); if (!await salva(false, true)) { m.t = 'Aprendi, mas ainda não consegui mandar para a nuvem. Está guardado neste PC.'; papo(); }
}
function lateral() {
  if (!testando()) return; if (semArquivos()) { $('tsa').innerHTML = ''; return; } const r = leRespostas(P.W) || [], j = linhas(P.W, F_JEITO), f = linhas(P.W, F_FATO), li = (t, k, i) => `<div class="lic"><span>${E(t)}</span>${dev() ? `<button class="b s" data-esq="${k}:${i}" title="Esquecer" aria-label="Esquecer">×</button>` : ''}</div>`;
  const tem = r.some(x => /xing/.test(sa(x.quando))), sug = [...(tem ? [] : ['Quando a pessoa xingar, diga que falar assim não é bom']), 'Você tem que falar frases curtas e animadas', 'Quando a pessoa der bom dia, diga bom dia, chefe!'];
  $('tsa').innerHTML = `<div class="d"><div><h3>O que aprendeu conversando</h3>${r.length + j.length + f.length ? r.map((x, i) => li(`Quando ${x.quando}: "${x.dizer}"`, 'r', i)).join('') + j.map((t, i) => li(t, 'j', i)).join('') + f.map((t, i) => li(t, 'f', i)).join('') : '<p class="m">Nada ainda. Ensine falando com ela.</p>'}</div>${edita() ? `<div style="display:grid;gap:8px"><h3>Experimente ensinar</h3>${sug.map(t => `<button class="b sug" data-sug="${E(t)}">${E(t)}</button>`).join('')}</div>` : ''}<button class="b" id="limpac">Começar conversa nova</button></div>`;
  $('limpac').onclick = () => { P.sinal?.abort(); Voz.para(); P.chat = []; P.ensina = 0; liga(); };
}
async function esquece(k) {
  const [q, i] = k.split(':'), x = q === 'r' ? F_RESP : q === 'j' ? F_JEITO : F_FATO; if (!await pergunta('Esquecer isso?', 'Sai do que ela aprendeu. Dá para trazer de volta pelo Histórico.', 'Esquecer')) return;
  if (q === 'r') { const j = leRespostas(P.W); j.splice(+i, 1); P.W.set(x, { t: JSON.stringify(j, null, 2) + '\n' }); } else { let n = -1; P.W.set(x, { t: P.W.get(x).t.split('\n').filter(l => !/^- /.test(l) || ++n !== +i).join('\n') }); } mexeu(); lateral(); salva(false, true);
}
function motorTela() {
  const s = window.Motor?.situacao || { fase: 'desligado' }, t = { baixando: `Baixando a IA: ${s.pct}%`, abrindo: 'Abrindo a IA na memória...', erro: 'A IA não abriu: ' + (/fetch|network|download/i.test(s.erro) ? 'confira a internet e tente de novo.' : /memory|alloc/i.test(s.erro) ? 'faltou memória. Feche outros programas e abas.' : s.erro), desligado: '' }[s.fase] || '';
  const vs = Voz.situacao, vt = { baixando: `Baixando o programa de voz: ${vs.pct}%`, abrindo: 'Abrindo a voz...', copiando: 'Copiando o jeito da voz. Só na primeira vez...', falando: 'Preparando a fala...' }[vs.fase] || ''; if ($('vzst')) $('vzst').textContent = vt;
  $('motor').innerHTML = !t && vt ? `<div class="lin e"><span>${E(vt)}</span></div>` : t ? `<span class="${s.fase === 'erro' ? 'er' : ''}">${E(t)}</span>${s.fase === 'baixando' ? `<div class="barra"><i style="width:${s.pct}%"></i></div>` : ''}` : ''; pintaTreino();
}
addEventListener('motor', () => { Motor.aviso.add(motorTela); if (P.m === 'treinar') esquerda(); ajuda(); }); if (window.Motor) Motor.aviso.add(motorTela);
$('fala').onsubmit = async e => {
  e.preventDefault(); const q = $('perg').value.trim(); if (!q || P.sinal) return; $('perg').value = ''; $('perg').style.height = ''; Voz.para(); P.chat.push({ q: perfil.nome, t: q });
  let l = edita() ? licao(q) : null; if (P.ensina && edita() && !l && !/\?\s*$/.test(q) && !/^(nao|nada|deixa|esquece)\b/.test(sa(q))) l = { tipo: 'jeito', t: arruma(q).slice(0, 600) }; P.ensina = 0;
  if (l?.nao) { P.chat.push({ q: P.e.nome, t: l.nao }); return papo(); }
  if (l?.pede) { P.ensina = 1; P.chat.push({ q: P.e.nome, t: 'Bora! Me diz o que você quer que eu aprenda ou mude.' }); return papo(); }
  if (l) { P.chat.push({ q: P.e.nome, t: 'Entendi que é para eu aprender isto. Posso guardar?', l }); return papo(); }
  responde(q);
};
async function responde(q, quente) {
  Voz.solta(); const p = P, m = { q: P.e.nome, t: 'Pensando...', p: q, vai: 1 }; P.chat.push(m); papo(); const b = $('fala').querySelector('button'), alto = () => { if (loc.le('alto') === '1' && P === p && testando()) setTimeout(() => dizVoz(m.t), 0); };
  const c = P.sinal = new AbortController(); b.textContent = 'Parar'; b.type = 'button';
  try {
    const T = await deOnde(), pr = respostaPronta(T, q); if (pr) { m.t = pr.dizer; m.f = [F_RESP].filter(x => P.W.has(x)); alto(); return; }
    await garante(); const me = lembra(T, q), hist = P.chat.slice(0, -2).filter(x => x.q && !x.er && !x.l).slice(1).slice(-6).map(x => ({ role: x.q === p.e.nome ? 'assistant' : 'user', content: x.t.slice(0, 900) })); while (hist[0]?.role === 'assistant') hist.shift();
    m.t = await Motor.pergunta([{ role: 'system', content: sistema(T, me) }, ...hist, { role: 'user', content: q }], { urgente: 1, max: 500, temp: quente ? .8 : .4, sinal: c.signal, aoEscrever: t => { m.t = t; if (P === p) papo(); } }) || 'Não saiu resposta. Tente perguntar de outro jeito.'; m.f = [...new Set(me.map(x => x.x))]; alto();
  } catch (x) { m.er = 1; if (c.signal.aborted) m.t = m.t === 'Pensando...' ? 'Parado.' : m.t; else { m.q = ''; m.t = traduz(x); } }
  finally { p.sinal = null; m.vai = 0; if (!m.q || m.er) m.p = ''; b.textContent = 'Enviar'; setTimeout(() => b.type = 'submit', 0); if (P === p) { papo(); if (!m.er && m.q) preparaFala(m); } }
}
$('papo').addEventListener('input', e => { if (e.target.dataset.cor) P.chat[e.target.dataset.cor].cor = e.target.value; });
$('papo').addEventListener('submit', e => { if (e.target.dataset.fcor) { e.preventDefault(); corrige(+e.target.dataset.fcor, e.target.querySelector('textarea').value); } });
$('perg').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!P.sinal) $('fala').requestSubmit(); } };
$('perg').oninput = e => { e.target.style.height = 'auto'; e.target.style.height = Math.min(130, e.target.scrollHeight + 2) + 'px'; };
$('alto').onchange = e => { loc.poe('alto', e.target.checked ? '1' : '0'); if (e.target.checked) dizVoz('Oi! Agora eu falo em voz alta.'); else Voz.para(); };
$('fala').querySelector('button').onclick = e => { if (P.sinal) { e.preventDefault(); P.sinal.abort(); } };

/* ================= vozes ================= */
/* Toda gravação passa por aqui: confere se é MP3 de verdade e mede duração, volume, silêncio, chiado e estouro. */
async function analisaVoz(u8) {
  const id3 = u8[0] === 73 && u8[1] === 68 && u8[2] === 51, quadro = u8[0] === 255 && (u8[1] & 0xe6) === 0xe2; if (!id3 && !quadro) return { serve: 0, notas: ['Não é um MP3 de verdade, só tem o nome.'] };
  let a; try { a = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(u8.slice().buffer); } catch { return { serve: 0, notas: ['O arquivo está estragado e não abre.'] }; }
  const s = a.getChannelData(0), n = Math.round(a.sampleRate * .05), q = []; let pico = 0, cheio = 0;
  for (let i = 0; i + n <= s.length; i += n) { let e = 0; for (let j = i; j < i + n; j++) { const v = Math.abs(s[j]); e += v * v; if (v > pico) pico = v; if (v > .985) cheio++; } q.push(Math.sqrt(e / n)); }
  const db = v => 20 * Math.log10(Math.max(v, 1e-5)), o = [...q].sort((x, y) => x - y), fundo = db(o[Math.floor(o.length * .08)] || 0), alto = db(o[Math.floor(o.length * .9)] || 0), corte = Math.max(alto - 22, -50), falando = q.filter(v => db(v) > corte).length * .05, dur = a.duration, notas = []; let serve = 2;
  if (dur < 3 || falando < 2) { serve = 0; notas.push('Curta demais: precisa de pelo menos 3 segundos de fala.'); } else if (falando < 15) { serve = 1; notas.push('Curta. Para clonar bem, grave uns 30 segundos.'); }
  if (db(pico) < -45) { serve = 0; notas.push('Está quase muda.'); } else if (alto < -32) { serve = Math.min(serve, 1); notas.push('Volume baixo. Fale mais perto do microfone.'); }
  if (cheio / s.length > .0005) { serve = Math.min(serve, 1); notas.push('O som estoura em alguns pontos. Fale um pouco mais longe.'); }
  if (serve && alto - fundo < 18) { serve = Math.min(serve, 1); notas.push('Tem barulho no fundo. Grave num lugar mais quieto.'); } if (serve && falando / dur < .4) { serve = Math.min(serve, 1); notas.push('Tem muito silêncio no meio.'); }
  if (serve === 2) notas.push('Boa para clonar.'); return { serve, notas, dur: Math.round(dur), fala: Math.round(falando), volume: Math.round(alto) };
}
const tempo = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
async function analisaVozes(lista, junto = []) {
  dlg(`${G}<h2>Analisando ${plural(lista.length, 'gravação', 'gravações')}...</h2></div>`); const tem = new Map([...P.W].concat(junto.map(([x, t, b]) => [x, { t, b }])).filter(([x, v]) => /^vozes-clonadas\/[^/]+\.json$/.test(x) && !v.b).map(([x, v]) => { try { const j = JSON.parse(v.t); return [j.gravacao, j.nome]; } catch { return ['', '']; } }));
  for (const v of lista) { v.a = await analisaVoz(v.u8); v.n = slug(v.n.replace(/\.mp3$/i, '')) + '.mp3'; }
  const nomeVoz = v => { const b = v.n.replace(/\.mp3$/, '').replace(/-/g, ' '); return b[0].toUpperCase() + b.slice(1); };
  dlg(`<form id="fav"><h2>Análise das gravações</h2><div style="display:grid;gap:10px;max-height:52vh;overflow:auto">${lista.map((v, i) => `<div class="cx-aviso ${['ruim', '', 'bom'][v.a.serve]}"><div class="lin e"><b>${E(v.n)}</b><span class="${['cor-er', 'cor-at', 'cor-ok'][v.a.serve]}">${['Não dá para usar', 'Dá para melhorar', 'Boa'][v.a.serve]}</span></div>${v.a.dur ? `<p class="m">${tempo(v.a.dur)} de gravação, ${v.a.fala} s falando</p>` : ''}${v.a.notas.map(t => `<p>${E(t)}</p>`).join('')}${v.a.serve && !tem.has(v.n) ? `<label class="r">Nome da voz<input class="c" data-nv="${i}" required maxlength="30" value="${E(nomeVoz(v))}"></label>` : ''}</div>`).join('')}</div><div class="fimd">${FECHA}${lista.some(v => v.a.serve) ? '<button class="b p">Colocar em Vozes</button>' : ''}</div></form>`);
  $('fav').onsubmit = e => { e.preventDefault(); const l = []; let padrao = ![...P.W].some(([x, v]) => /^vozes-clonadas\/[^/]+\.json$/.test(x) && /"padrao":\s*true/.test(v.t));
    lista.forEach((v, i) => { if (!v.a.serve) return; l.push(['vozes-clonadas/' + v.n, b64(v.u8), true]); const q = D.querySelector(`[data-nv="${i}"]`); if (q) { l.push(['vozes-clonadas/' + v.n.replace('.mp3', '.json'), JSON.stringify({ nome: q.value.trim(), padrao, gravacao: v.n, analise: { duracao: v.a.dur, falando: v.a.fala, resultado: ['', 'dá para melhorar', 'boa'][v.a.serve] } }, null, 2) + '\n']); padrao = false; } }); D.close(); poeArquivos(l); };
}
function fala_(t, tom = 1, vel = 1) {
  if (!('speechSynthesis' in window)) return avisa('Este navegador não tem voz.'); speechSynthesis.cancel(); const b = speechSynthesis.getVoices().find(v => /pt[-_]BR/i.test(v.lang));
  const partes = t.replace(/```[\s\S]*?(```|$)/g, ' ').replace(/[*#`_]/g, '').match(/[^.!?\n]+[.!?]*/g) || []; for (const x of partes.slice(0, 40)) if (x.trim()) { const u = new SpeechSynthesisUtterance(x.trim()); u.lang = 'pt-BR'; u.pitch = tom; u.rate = vel; if (b) u.voice = b; speechSynthesis.speak(u); }
}
function vozPadrao() { for (const [x, v] of P.W) if (/^criar-voz\/vozes\/[^/]+\.json$/.test(x)) { try { const j = JSON.parse(v.t); if (j.padrao) return [+j.tom || 1, +j.velocidade || 1]; } catch { /* arquivo com erro */ } } return [1, 1]; }
function vozes() {
  const J = re => [...P.W.keys()].filter(x => re.test(x)).map(x => { try { const j = JSON.parse(P.W.get(x).t); return j?.nome ? { x, ...j } : null; } catch { return null; } }).filter(Boolean), cl = J(/^vozes-clonadas\/[^/]+\.json$/), cr = J(/^criar-voz\/vozes\/[^/]+\.json$/), li = (v, i) => `<div class="pes"><label class="sw"><input type="radio" name="vz" data-i="${i}" ${v.padrao ? 'checked' : ''} ${edita() ? '' : 'disabled'} style="width:18px;height:18px;accent-color:var(--az)">${E(v.nome)}${v.padrao ? ' <span class="m">(padrão)</span>' : ''}${v.analise?.resultado ? ` <span class="m">${E(v.analise.resultado)}</span>` : ''}</label><span class="lin">${v.gravacao ? `<button class="b" type="button" data-ov="${i}">Gravação</button><button class="b p" type="button" data-cl="${i}">Falar</button>` : `<button class="b" type="button" data-ov="${i}">Ouvir</button>`}${edita() ? `<button class="b s" type="button" data-av="${i}" title="Apagar esta voz" aria-label="Apagar a voz ${E(v.nome)}">${svg('M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13')}</button>` : ''}</span></div>`, L = [...cl, ...cr];
  $('vzc').innerHTML = `<div><h2>Vozes clonadas</h2><p class="m">Só MP3. Cada gravação passa pela análise antes de entrar.</p><div>${cl.map((v, i) => li(v, i)).join('') || '<p class="m">Nenhuma ainda. Adicione a gravação de quem aceitou emprestar a voz.</p>'}</div>${edita() ? '<div><button class="b p" type="button" id="vadd">Adicionar gravação MP3</button></div>' : ''}${cl.length ? `<label class="r">O que falar<textarea class="c" id="vtx" rows="3" maxlength="400">Oi! Eu sou ${E(P.e.nome)}, e agora eu falo com esta voz. O que a gente vai fazer hoje?</textarea></label><div class="lin"><button class="b" type="button" id="vpa">Parar</button><span class="m" id="vzst"></span></div>` : ''}<p class="m">Use só a voz de quem autorizou. Tudo roda neste PC.</p>${cl.length ? `<label class="r">Qualidade da voz<select class="c" id="vfo"><option value="0">Normal: mais rápida (baixa 213 MB)</option><option value="1" ${Voz.forte() ? 'selected' : ''}>Mais natural: demora mais para ficar pronta (baixa uns 440 MB)</option></select></label>${Voz.baixada() ? '' : '<p class="m">Baixa no primeiro Falar, uma vez só.</p>'}` : ''}</div><div><h2>Vozes criadas</h2><div>${cr.map((v, i) => li(v, i + cl.length)).join('') || '<p class="m">Nenhuma ainda.</p>'}</div>${edita() ? `<form id="fvoz" style="display:grid;gap:13px;border-top:1px solid var(--l);padding-top:14px"><h3>Criar voz</h3><label class="r">Como você quer a voz?<textarea class="c" id="vd" rows="2" required maxlength="300" placeholder="Grave, calma, de narrador de documentário"></textarea></label><div class="lin"><label class="r" style="flex:1">Tom<input type="range" id="vt" min="0" max="2" step=".1" value="1"></label><label class="r" style="flex:1">Velocidade<input type="range" id="vv" min=".5" max="1.800" step=".1" value="1"></label></div><label class="r">Nome da voz<input class="c" id="vn" required maxlength="30" autocomplete="off"></label><p class="er" id="ve" role="alert"></p><div class="fimd"><button class="b" type="button" id="vo">Ouvir</button><button class="b p">Criar voz</button></div></form>` : ''}</div>`;
  const fala = (tom, vel) => fala_(`Oi! Eu sou ${P.e.nome}, e esta é a minha voz.`, tom, vel);
  $('vzc').querySelectorAll('[data-ov]').forEach(b => b.onclick = async () => { const v = L[b.dataset.ov]; if (!v.gravacao) return fala(+v.tom || 1, +v.velocidade || 1); const x = pasta(v.x) + '/' + v.gravacao, a = P.W.get(x); if (!a?.b) return avisa(`Falta subir ${v.gravacao} na pasta ${titulo(pasta(v.x))}.`); try { await traz([a.h ?? await marca(a.t, true)], true); new Audio('data:audio/mpeg;base64,' + (a.t ?? P.textos.get(a.h).t)).play(); } catch (x) { avisa(traduz(x)); } });
  $('vzc').querySelectorAll('[data-i]').forEach(r => r.onchange = () => { L.forEach((v, i) => { const { x, ...j } = v, n = i === +r.dataset.i; if (!!j.padrao !== n) P.W.set(x, { t: JSON.stringify({ ...j, padrao: n }, null, 2) + '\n' }); }); mexeu(); });
  $('vzc').querySelectorAll('[data-cl]').forEach(b => b.onclick = () => { const v = L[b.dataset.cl], x = pasta(v.x) + '/' + v.gravacao; if (!P.W.get(x)?.b) return avisa(`Falta subir ${v.gravacao}.`); dizVoz($('vtx').value || 'Oi!', x); }); if ($('vpa')) $('vpa').onclick = () => Voz.para();
  $('vzc').querySelectorAll('[data-av]').forEach(b => b.onclick = () => { const v = L[b.dataset.av]; apagaArquivo(v.x, 'a voz ' + v.nome); });
  if ($('vfo')) $('vfo').onchange = e => { Voz.para(); loc.poe('voz-forte', e.target.value); Voz.fecha(); vozes(); }; const vp = vozClonada(); if (vp && Voz.baixada()) Voz.aquece(vp);
  if ($('vadd')) $('vadd').onclick = () => $('fvozes').click();
  if ($('vo')) $('vo').onclick = () => fala(+$('vt').value, +$('vv').value);
  if ($('fvoz')) $('fvoz').onsubmit = e => { e.preventDefault(); const d = $('vd').value.trim(), s = sa(d), n = $('vn').value.trim(); if ((/\b(clon|imit|igual|identic|parecid|mesma voz)/.test(s)) || (/\bvoz d[aoe]s? /.test(s) && !/\bvoz d[aoe]s? (um |uma )?(narrador|robo|crianca|velh|homem|mulher|jovem|heroi|vilao|locutor|monstro)/.test(s))) return $('ve').textContent = 'Aqui não dá para imitar outra pessoa. Descreva o jeito: grave, rápida, animada.'; if (L.some(v => sa(v.nome) === sa(n))) return $('ve').textContent = 'Já existe uma voz com esse nome.'; P.W.set(`criar-voz/vozes/${slug(n)}.json`, { t: JSON.stringify({ nome: n, descricao: d, tom: +$('vt').value, velocidade: +$('vv').value, padrao: false }, null, 2) + '\n' }); mexeu(); avisa('Voz criada. Salve para guardar.'); };
}
const mexeu = () => { P.res = []; guardaPC(); edChave = ''; arv(); abas(); ed(1); est(); if (P.m === 'vozes') vozes(); };

/* ================= equipe ================= */
const PAPEL = { dev: 'Desenvolvedor', ajudante: 'Ajudante', visitante: 'Visitante' };
function equipe() {
  const e = P.e, vt = (t, a) => e.votos.filter(v => v.tipo === t && v.alvo === a), devs = e.equipe.filter(x => x.papel === 'dev'), ap = vt('apagar', P.id), jaA = ap.some(v => v.u === eu);
  dlg(`${G}<h2>Equipe</h2><div>${e.equipe.map(x => { const v = vt('remover', x.u), ja = v.some(y => y.u === eu); return `<div class="pes">${rostoDe(x, 42)}<span style="flex:1"><b>${E(x.nome)}</b>${x.u === eu ? ' <span class="m">(você)</span>' : ''}<br><span class="m">${PAPEL[x.papel]}${x.pct ? `, emprestando ${x.pct}% do PC` : ''}${v.length ? `. ${plural(v.length, 'voto', 'votos')} para sair` : ''}<br><span class="${x.u === eu || x.online ? 'cor-ok' : ''}">${E(faz(x))}</span></span></span><span class="lin">${dev() && x.u !== eu ? (x.papel === 'dev' ? '' : `<select class="c" style="width:auto" data-pp="${x.u}" aria-label="Papel de ${E(x.nome)}">${Object.entries(PAPEL).map(([k, n]) => `<option value="${k}" ${k === x.papel ? 'selected' : ''}>${n}</option>`).join('')}</select>`) + `<button class="b" data-tira="${x.u}" data-ja="${ja ? 1 : ''}">${ja ? 'Tirar meu voto' : x.papel === 'dev' ? 'Votar para sair' : 'Tirar'}</button>` : ''}${x.u === eu ? '<button class="b" id="eqp">Meu perfil</button><button class="b" id="eqs">Sair da equipe</button>' : ''}</span></div>`; }).join('')}</div>
  ${dev() ? `<form id="finv" class="lin"><label class="r" style="flex:1">Chamar alguém como<select class="c" id="ivp"><option value="dev">Desenvolvedor: pode tudo</option><option value="ajudante">Ajudante: mexe nos arquivos e empresta o PC</option><option value="visitante">Visitante: só olha e testa</option></select></label><button class="b p" style="align-self:end">Criar convite</button></form><div id="ivr"></div><p class="m">Tirar um desenvolvedor precisa do voto de todos os outros, e de pelo menos dois.</p><div class="lin e" style="border-top:1px solid var(--l);padding-top:12px"><span>Apagar o projeto<br><span class="m">${ap.length} de ${devs.length} desenvolvedores aceitaram. Fica 30 dias na lixeira.</span></span><button class="b" id="eqa">${jaA ? 'Tirar meu voto' : 'Votar para apagar'}</button></div>` : ''}<p class="m">Espaço usado: ${(e.espaco / 1e6).toFixed(1).replace('.', ',')} de 25 MB</p><div class="fimd">${FECHA}</div></div>`);
  const executaEq = async (f, ok) => { try { const r = await f(); await pulso(); if (P.id && D.open) equipe(); if (ok) avisa(ok(r)); } catch (x) { avisa(traduz(x), 5000); } };
  D.querySelectorAll('[data-pp]').forEach(s => s.onchange = () => executaEq(() => rpc('papel', { p: P.id, alvo: s.dataset.pp, novo: s.value })));
  D.querySelectorAll('[data-tira]').forEach(b => b.onclick = async () => { const n = nome(b.dataset.tira), ja = !!b.dataset.ja; if (!ja && !await pergunta(`Tirar ${n} da equipe?`, 'O que já entrou nas versões prontas continua no projeto. A parte que ainda não foi juntada sai.', 'Sim')) return equipe(); executaEq(() => rpc('votar', { p: P.id, que: 'remover', alvo: b.dataset.tira, sim: !ja }), r => r === 'feito' ? `${n} saiu da equipe` : r === 'esperando' ? 'Voto guardado. Falta o dos outros.' : 'Voto retirado'); });
  if ($('eqp')) $('eqp').onclick = () => meuPerfil(async () => { await pulso(); P.propsK = ''; gente(); props(); });
  if ($('eqs')) $('eqs').onclick = async () => { if (!await pergunta('Sair da equipe?', 'Você perde o acesso ao projeto. A sua parte que ainda não foi juntada sai.', 'Sair')) return; try { await rpc('sair', { p: P.id }); P.W.clear(); P.minha = {}; projetos(); } catch (x) { avisa(traduz(x), 5000); } };
  if ($('eqa')) $('eqa').onclick = async () => { if (!jaA && !await pergunta('Votar para apagar o projeto?', 'Quando todos os desenvolvedores aceitarem, ele vai para a lixeira por 30 dias.', 'Votar')) return equipe(); try { const r = await rpc('votar', { p: P.id, que: 'apagar', alvo: null, sim: !jaA }); D.close(); if (r === 'feito') { avisa('Projeto na lixeira por 30 dias'); P.W.clear(); P.minha = {}; projetos(); } else { await pulso(); equipe(); } } catch (x) { avisa(traduz(x), 5000); } };
  if ($('finv')) $('finv').onsubmit = async ev => { ev.preventDefault(); try { const c = await rpc('convidar', { p: P.id, qual: $('ivp').value }), t = c.match(/.{4}/g).join('-'); $('ivr').innerHTML = `<div class="cx-aviso bom"><p>Mande este código para a pessoa. Vale 7 dias e uma vez só.</p><div class="lin e"><b style="font:600 19px var(--mono)" id="ivc">${t}</b><button class="b" type="button" id="ivk">Copiar</button></div></div>`; $('ivk').onclick = () => navigator.clipboard.writeText(t).then(() => avisa('Copiado'), () => avisa('Selecione o código e copie')); } catch (x) { avisa(traduz(x), 5000); } };
}

/* ================= treinar ================= */
const PEDIDOS = ['Python', 'JavaScript', 'Telas', 'Conversa', 'Outros'];
function meuPC() { const n = window.Motor ? Motor.NUCLEOS : navigator.hardwareConcurrency || 2, p = +loc.le('ajuda' + P.id) || 0, u = window.Motor ? Motor.nucleosPara(p || 25) : 1; return `<div style="display:grid;gap:9px"><div class="lin e"><h3>Meu PC</h3><div class="seg">${[[0, 'Não ajudar'], [25, '25%'], [50, '50%']].map(([v, t]) => `<button data-pct="${v}" class="${v === p ? 'on' : ''}">${t}</button>`).join('')}</div></div><p class="m" id="pcuso">${p ? `A trava deixa a IA usar ${u} de ${plural(n, 'núcleo', 'núcleos')} do processador${n * p / 100 < 1 ? ', com descanso para não passar de ' + p + '%' : ''}. O Cortex precisa ficar aberto, mas pode minimizar.` : 'Seu PC só ajuda se você escolher quanto emprestar.'}</p><label class="r">Tamanho da IA neste PC<select class="c" id="modelo">${Object.entries(window.Motor?.modelos || {}).map(([k, m]) => `<option value="${k}" ${k === MODELO() ? 'selected' : ''}>${m.nome} (${m.mb >= 1000 ? (m.mb / 1000).toFixed(1).replace('.', ',') + ' GB' : m.mb + ' MB'})</option>`).join('')}</select></label></div>`; }
function esquerda() {
  if (P.m !== 'treinar' || !P.e) return; if (semArquivos()) { $('tresq').innerHTML = CARTAO_VAZIO('treinar'); return; } const T = P.tt, tr = P.e.treino, ms = [...P.W.keys()].filter(x => /^memorias\//.test(x) && !/indice\.md$/.test(x));
  let h = `<div class="lin e"><h2>Treino de ${E(nome(eu))}</h2><div class="seg">${[['tempo', 'Por tempo'], ['cmd', 'Com comandos'], ['prova', 'Prova']].map(([k, n]) => `<button data-tt="${k}" class="${k === T ? 'on' : ''}">${n}</button>`).join('')}</div></div>`;
  if (T === 'tempo') {
    h += tr ? `<div class="lin e"><div><p class="m">Aprendendo sobre ${E(tr.assunto)}</p><div id="rel"></div></div>${dev() ? `<div class="lin"><button class="b" id="tp">${tr.estado === 'pausado' ? 'Continuar' : 'Pausar'}</button><button class="b" id="tpara">Parar</button></div>` : ''}</div><div class="barra"><i id="tb"></i></div><div class="vivo" id="tv" role="log"></div>` : dev() ? `<form id="ft" style="display:grid;gap:14px"><label class="r">O que ela vai aprender?<input class="c" id="ta" required maxlength="80" placeholder="Segunda Guerra Mundial" autocomplete="off"></label><label class="r">Por quanto tempo?<select class="c" id="tm"><option value="10">10 minutos</option><option value="30" selected>30 minutos</option><option value="60">1 hora</option><option value="180">3 horas</option></select></label><label class="r">De onde?<select class="c" id="tf"><option value="web">Internet: Wikipédia e Wikilivros</option><option value="meu">Textos nossos, que eu vou colar</option></select></label><label class="r" id="tcx" hidden>Cole o texto<textarea class="c" id="tc" rows="7" maxlength="600000"></textarea></label><p class="m">Ela lê sozinha até o tempo acabar e deixa um rascunho para você aprovar. O treino é só seu: os outros têm o deles, na tela deles.</p><div><button class="b p">Começar treino</button></div></form>` : '<p class="m">Só um desenvolvedor pode mandar treinar.</p>'; h += '<div id="outrosT"></div>' + meuPC();
  } else if (T === 'cmd') { const c = P.cmd; h += edita() ? `<form id="fc" style="display:grid;gap:12px"><label class="r">Mande ela fazer uma coisa<textarea class="c" id="cp" rows="3" required maxlength="1500" placeholder="Faz uma função em Python que soma uma lista de números">${E(c?.p || '')}</textarea></label><label class="r">Assunto<select class="c" id="ca">${PEDIDOS.map(a => `<option ${c?.a === a ? 'selected' : ''}>${a}</option>`).join('')}</select></label><label class="sw"><input type="checkbox" id="cz" ${loc.le('conserta') !== '0' ? 'checked' : ''}>Se for código, rodar e tentar consertar os erros</label><div><button class="b p" ${c?.vai ? 'disabled' : ''}>${c?.vai ? 'Fazendo...' : c ? 'Fazer de novo' : 'Mandar fazer'}</button></div></form>` : '<p class="m">Visitante só olha.</p>';
    if (c) h += `<div style="display:grid;gap:12px"><h3>O que ela fez</h3><div class="resp" id="cr">${E(c.r || 'Pensando...')}</div>${c.s ? `<div class="recado ${c.sok ? '' : 'er'}" style="white-space:pre-wrap">${E(c.s)}</div>` : ''}${c.vai || !c.r ? '' : `<div class="lin">${[['acertou', 'Acertou'], ['quase', 'Quase'], ['errou', 'Errou']].map(([k, n]) => `<button class="b ${c.n === k ? 'p' : ''}" data-nota="${k}" ${c.n ? 'disabled' : ''}>${n}</button>`).join('')}</div>`}${c.n && c.n !== 'acertou' && !c.ens ? '<form id="fe" style="display:grid;gap:10px"><label class="r">O que ela precisa aprender com isso?<textarea class="c" id="ce" rows="2" required maxlength="300" placeholder="Sempre conferir se a lista está vazia"></textarea></label><div><button class="b p">Ensinar</button></div></form>' : ''}</div>`; }
  else { const p = P.prova; h += ms.length ? `<form id="fp" style="display:grid;gap:12px"><label class="r">Peça um resumo<select class="c" id="pa">${ms.map(m => `<option value="${E(m)}" ${p?.f === m ? 'selected' : ''}>${E(m.split('/').pop().replace(/\.\w+$/, '').replace(/-/g, ' '))}</option>`).join('')}</select></label><div class="lin"><button class="b p" value="1" ${p?.vai ? 'disabled' : ''}>Responder com memória</button><button class="b" value="0" ${p?.vai ? 'disabled' : ''}>Responder sem memória</button></div></form>` : '<p class="m">Ela ainda não tem memórias na sua parte. Treine um assunto e aprove o rascunho.</p>'; if (p) h += `<div style="display:grid;gap:10px"><h3>${p.c ? 'Com memória' : 'Sem memória'}</h3><div class="resp" id="pr" style="font-family:inherit;font-size:15px">${E(p.r || 'Pensando...')}</div>${p.c ? `<button class="link" style="justify-self:start" data-f="${E(p.f)}">Conferir em ${E(p.f)}</button>` : ''}</div>`; }
  $('tresq').innerHTML = h; pintaTreino();
  if ($('tf')) $('tf').onchange = () => { $('tcx').hidden = $('tf').value !== 'meu'; }; if ($('modelo')) $('modelo').onchange = async () => { loc.poe('modelo', $('modelo').value); if (Motor.pronto) await Motor.desliga(); esquerda(); };
  if ($('tp')) $('tp').onclick = () => mudaTreino(P.e.treino?.estado === 'pausado' ? 'continuar' : 'pausar'); if ($('tpara')) $('tpara').onclick = () => mudaTreino('parar');
}
async function mudaTreino(a) { try { await rpc('treino_mudar', { p: P.id, acao: a }); if (a !== 'continuar') sinalT?.abort(); await pulso(); } catch (x) { avisa(traduz(x)); } }
function direita() {
  if (!P.e) return; const meu = r => r.para === eu; const cartao = r => `<div class="ras"><div class="lin e"><b>${E(r.assunto)}</b><span class="m">${r.tipo === 'regra' ? 'Regra nova' : 'Memória'}, para ${E(nome(r.para))}</span></div><pre>${E(r.texto.slice(0, 20000))}</pre>${r.fonte ? `<details><summary>Ver o texto que ela leu</summary><pre>${E(r.fonte.slice(0, 40000))}</pre></details>` : ''}${dev() ? `${r.fonte ? `<label class="sw"><input type="checkbox" data-fo="${r.id}" checked>Guardar também o texto que ela leu</label>` : ''}<div class="lin"><button class="b p" data-ap="${r.id}">Aprovar</button><button class="b" data-jo="${r.id}">Jogar fora</button></div>${meu(r) ? '' : `<p class="m">Se você aprovar, entra na sua parte.</p>`}` : ''}</div>`, meus = P.ras.filter(meu), deles = P.ras.filter(r => !meu(r));
  $('trdir').innerHTML = `<h2>Meus rascunhos</h2>${meus.map(cartao).join('') || '<p class="m">O que ela aprender no seu treino aparece aqui. Só vira memória depois de aprovado.</p>'}${deles.length ? `<details><summary>Rascunhos dos outros (${deles.length})</summary><div style="display:grid;gap:12px;padding-top:12px">${deles.map(cartao).join('')}</div></details>` : ''}<h2>Nível por assunto</h2>${P.e.niveis.map(v => `<div style="display:grid;gap:5px"><div class="lin e"><span>${E(v.a)}</span><span class="m">${v.ok} de ${v.n} certas</span></div><div class="barra"><i style="width:${v.ok / v.n * 100}%"></i></div></div>`).join('') || '<p class="m">Dê notas em Com comandos para ver onde ela está forte e fraca.</p>'}`;
}
async function aprova(id) {
  const r = P.ras.find(x => x.id === id); if (!r) return; const fo = document.querySelector(`[data-fo="${id}"]`)?.checked;
  try { if (!await rpc('rascunho_fim', { p: P.id, qual: id, aprovado: true })) throw new Error('cx:Alguém já resolveu esse rascunho.'); let x;
    const junta = (x, t, ini) => { const v = P.W.get(x); P.W.set(x, { t: limpa((v ? v.t.trimEnd() + '\n' + (r.tipo === 'regra' ? '' : '\n') : ini) + t) }); };
    if (r.tipo === 'regra') { x = regras(P.W) || 'personalidade/regras.md'; junta(x, r.texto + '\n', '# Regras\n'); }
    else { const s = slug(r.assunto); x = `memorias/${s}.md`; const t = `Mandou aprender: ${nome(r.para)}, ${new Date().toLocaleDateString('pt-BR')}\n\n${r.texto}\n${fo && r.fonte ? `\n# Texto original\n${r.fonte}\n` : ''}`; if (new Blob([(P.W.get(x)?.t || '') + t]).size > 9e5) { x = `memorias/${s}-${Date.now().toString(36)}.md`; } junta(x, t, `# ${r.assunto}\n`); const i = 'memorias/indice.md', n = x.split('/').pop().replace('.md', ''); if (!P.W.get(i)?.t.split('\n').includes('- ' + n)) { const v = P.W.get(i); P.W.set(i, { t: (v ? v.t.trimEnd() : '# Tudo que já aprendeu') + '\n- ' + n + '\n' }); } }
    P.ras = P.ras.filter(y => y.id !== id); mexeu(); if (await salva()) avisa('Aprovado e salvo na sua parte: ' + x, 5000); direita(); esquerda();
  } catch (x) { avisa(traduz(x), 5000); await pulso(); }
}
function pintaTreino() {
  const s = window.Motor?.situacao, t = P.e?.treino; $('uso').textContent = s?.fase === 'pronto' ? `IA usando ${Motor.usoAgora()}% do processador` : s?.fase === 'baixando' ? `Baixando a IA: ${s.pct}%` : ''; if ($('outrosT')) $('outrosT').innerHTML = P.e.treinos.filter(x => x.por !== eu).map(x => `<p class="m lin">${rosto(nome(x.por), fotoDe(x.por), 24)}<span>${E(nome(x.por))} está treinando ${E(x.assunto)}${x.estado === 'pausado' ? ' (pausado)' : ''}, ${plural(x.lidos, 'parte lida', 'partes lidas')}</span></p>`).join('');
  if (P.m !== 'treinar' || !t || !$('rel')) return;
  const f = Math.max(0, t.minutos * 60 - t.usado), z = n => String(Math.floor(n)).padStart(2, '0'); $('rel').textContent = (f >= 3600 ? Math.floor(f / 3600) + ':' : '') + z(f % 3600 / 60) + ':' + z(f % 60); $('tb').style.width = Math.min(100, t.usado / t.minutos / 60 * 100) + '%';
  const aj = P.e.equipe.filter(x => x.pct), o = []; o.push(t.estado === 'pausado' ? 'Pausado' : aj.length ? 'Ajudando: ' + juntaNomes(aj.map(x => `${x.nome} (${x.pct}%)`)) : 'Nenhum PC ajudando agora. O tempo está parado.'); if (s?.fase === 'baixando') o.push(`Este PC está baixando a IA: ${s.pct}%`); if (s?.fase === 'abrindo') o.push('Este PC está abrindo a IA'); if (s?.fase === 'erro') o.push('A IA não abriu neste PC. Confira a internet e a memória livre.');
  t.agora.forEach(a => o.push(`${nome(a.u)}: ${{ busca: 'procurando páginas sobre', pagina: 'abrindo', texto: 'lendo' }[a.tipo]} ${a.titulo}`)); o.push(`${plural(t.lidos, 'parte lida', 'partes lidas')}, ${t.fila} na fila`); t.ultimas.forEach(u => o.push('Aprendeu: ' + u)); $('tv').innerHTML = o.map(x => `<p>${E(x)}</p>`).join('');
}
setInterval(pintaTreino, 3000);

/* ---- este PC trabalhando no treino da equipe ---- */
let ajudando = null, sinalT = null;
function ajuda() { // liga ou desliga conforme o que a pessoa permitiu
  const p = P.id && P.e ? +loc.le('ajuda' + P.id) || 0 : 0, quer = p && edita() && P.e?.treinos.some(t => t.estado === 'rodando') && window.Motor;
  if (!quer) { if (ajudando) { ajudando.fim = 1; sinalT?.abort(); } return; } if (ajudando || !navigator.locks) return;
  const eu_ = ajudando = { id: P.id }; navigator.locks.request('cx-treino', { ifAvailable: true }, async l => { if (l) await trabalha(eu_, p); else eu_.outra = 1; }).catch(x => log('er', 'O treino parou neste PC: ' + traduz(x))).finally(async () => { if (eu_.outra) await Motor.dorme(15000); ajudando = null; if (!eu_.fim) setTimeout(() => ajuda(), 4000); else if (!P.id || !P.chat.length) Motor.desliga(); });
}
async function trabalha(me, pct) {
  const id = me.id, vivo = () => !me.fim && P.id === id; let atual = null; loc.poe('pct', pct);
  try { await Motor.liga(MODELO(), pct); loc.poe('baixou-' + MODELO(), '1'); } catch { avisa('A IA não abriu neste PC. Vou tentar de novo daqui a pouco.', 5000); me.outra = 1; return; }
  const bate = (async () => { while (vivo()) { try { const r = await rpc('batida', { p: id, quanto: pct, pedaco: atual }); if (r !== 'rodando') { me.fim = 1; sinalT?.abort(); } } catch { /* sem internet: tenta de novo */ } for (let i = 0; i < 12 && vivo(); i++) await Motor.dorme(1000); } })();
  while (vivo()) {
    let d; try { d = await rpc('pegar_pedaco', { p: id }); } catch { await Motor.dorme(8000); continue; } if (!d) { await Motor.dorme(4000); continue; }
    atual = d.id; sinalT = new AbortController(); let r = 'falhou', novos = [];
    try { if (d.tipo === 'busca') { novos = await busca(d); r = 'ok'; } else if (d.tipo === 'pagina') { novos = await pagina(d); r = 'ok'; } else { r = await anota(d, sinalT.signal); if (!r || /^\W*nada\W*$/i.test(r)) r = 'falhou'; } } catch (x) { r = sinalT.signal.aborted || x?.name === 'AbortError' || /fetch|network/i.test(x?.message) ? 'devolver' : 'falhou'; if (r === 'devolver' && vivo()) await Motor.dorme(3000); }
    for (let k = 0; k < 4; k++) { try { await rpc('entregar', { p: id, pedaco: d.id, resultado: r, novos }); break; } catch { await Motor.dorme(4000); } } atual = null;
  }
  await bate; rpc('batida', { p: id, quanto: 0 }).catch(() => 0);
}
const WIKI = { pt: 'https://pt.wikipedia.org', livros: 'https://pt.wikibooks.org' };
async function wiki(s, q) { const r = await fetch(`${WIKI[s]}/w/api.php?` + new URLSearchParams({ format: 'json', formatversion: '2', origin: '*', action: 'query', ...q }), { credentials: 'omit' }); if (!r.ok) throw new Error('network ' + r.status); return r.json(); }
async function busca(d) {
  const [s, n] = d.chave.split(':'), j = await wiki(s, { list: 'search', srsearch: d.titulo, srlimit: '5', sroffset: n, srnamespace: '0' }), l = (j.query?.search || []).map(x => ({ tipo: 'pagina', chave: s + ':' + x.pageid, titulo: x.title }));
  const mais = j.continue && +n < 30 ? `${s}:${+n + 5}` : s === 'pt' ? 'livros:0' : ''; if (mais) l.push({ tipo: 'busca', chave: mais, titulo: d.titulo }); return l;
}
const FORA = /^(refer|ver tamb|liga[cç][oõ]es ext|bibliografia|notas|leitura|galeria|fontes)/i;
function corta(t, max = 2600) { const o = []; let a = ''; for (let p of t.split(/\n+/)) { p = p.trim(); while (p.length > max) { let c = p.lastIndexOf('. ', max); if (c < max / 2) c = max; if (a) { o.push(a); a = ''; } o.push(p.slice(0, c + 1).trim()); p = p.slice(c + 1).trim(); } if (!p) continue; if (a && a.length + p.length > max) { o.push(a); a = ''; } a += (a ? '\n' : '') + p; } if (a) o.push(a); return o; }
async function pagina(d) {
  const [s, n] = d.chave.split(':'), j = await wiki(s, { prop: 'extracts', explaintext: '1', exsectionformat: 'wiki', pageids: n }), p = j.query?.pages?.[0]; if (!p?.extract) return []; const o = [], link = `${WIKI[s]}/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`;
  let sec = '', b = ''; const fecha = () => { if (b.trim().length > 200 && !FORA.test(sec)) for (const c of corta(b)) if (c.length > 200) o.push({ tipo: 'texto', chave: d.chave + ':' + o.length, titulo: p.title + (sec ? ': ' + sec : ''), link, texto: c }); b = ''; }; for (const l of p.extract.split('\n')) { const m = l.match(/^(==+)\s*(.+?)\s*\1$/); if (m) { if (m[1].length === 2 || b.length > 1500) { fecha(); sec = m[2]; } else b += m[2] + '\n'; } else b += l + '\n'; } fecha(); return o.slice(0, 40);
}
const anota = async (d, sinal) => limpa(await Motor.pergunta([{ role: 'system', content: 'Você estuda textos e faz anotações em português do Brasil. Use só o que está no texto. Nunca invente nomes, números ou datas.' }, { role: 'user', content: `Assunto do estudo: ${d.assunto}\n\nTexto "${d.titulo}":\n${d.texto}\n\nEscreva os fatos importantes desse texto com as suas palavras, um por linha, em frases curtas. Se o texto não tiver nada sobre ${d.assunto}, responda só: NADA` }], { max: 320, temp: .2, sinal }));

$('tr').addEventListener('submit', async e => {
  e.preventDefault(); const k = e.target.id, v = i => $(i).value.trim(), p = P;
  if (k === 'ft') { const meu = $('tf').value === 'meu', tx = meu ? corta(limpa(v('tc'))).slice(0, 300) : []; if (meu && !tx.length) return avisa('Cole o texto primeiro'); const b = e.submitter; if (b) b.disabled = true; try { const as = v('ta'), mi = +v('tm'); await garante(); await rpc('treinar', { p: p.id, assunto: as, minutos: mi, textos: tx }); if (!+loc.le('ajuda' + p.id)) loc.poe('ajuda' + p.id, PCT()); await pulso(); } catch (x) { avisa(traduz(x), 6000); } if (b) b.disabled = false; esquerda(); }
  if (k === 'fc') { const c = P.cmd = { p: v('cp'), a: v('ca'), r: '', vai: 1 }, z = $('cz').checked; loc.poe('conserta', z ? '1' : '0'); esquerda();
    try { await garante(); const me = lembra(P.W, c.p), msgs = [{ role: 'system', content: sistema(P.W, me) + '\nQuando pedirem código, escreva o código inteiro num bloco com o nome da linguagem.' }, { role: 'user', content: c.p }], fala = async () => c.r = await Motor.pergunta(msgs, { urgente: 1, max: 900, temp: .2, aoEscrever: t => { c.r = t; if (P.cmd === c && $('cr')) $('cr').textContent = t; } }); await fala();
      for (let vez = 0; z && vez < 3; vez++) { const m = c.r.match(/```(python|py|javascript|js)\s*\n([\s\S]*?)(```|$)/i); if (!m) break; if (rodando) { c.s = 'Não rodei: já tem outro código rodando.'; break; } c.s = 'Rodando o código...'; c.sok = 1; if (P.cmd === c) esquerda(); const out = [], arq = /^p/i.test(m[1]) ? 'teste_da_ia.py' : 'teste_da_ia.js'; let lim; const R = await executa(arq, { [arq]: m[2] }, [], d => out.push(d), f => { clearTimeout(lim); if (!f) lim = setTimeout(() => paraCodigo('Demorou mais de 15 segundos.'), 15000); }); clearTimeout(lim); c.sok = R.ok; const sai = out.join('\n').slice(0, 1500); c.s = R.ok ? `Rodou sem erro${vez ? ` depois de ${plural(vez, 'conserto', 'consertos')}` : ''}.${sai ? '\nMostrou:\n' + sai : ''}` : `Deu erro${R.linha ? ' na linha ' + R.linha : ''}: ${R.erro}`; if (R.ok || vez === 2) break; c.s += '\nTentando consertar...'; if (P.cmd === c) esquerda(); msgs.push({ role: 'assistant', content: c.r.slice(0, 3000) }, { role: 'user', content: `O código deu este erro${R.linha ? ' na linha ' + R.linha : ''}: ${R.erro}\nEscreva o código inteiro corrigido.` }); if (msgs.length > 4) msgs.splice(2, 2); await fala(); }
    } catch (x) { c.r ||= traduz(x); c.er = 1; c.s = traduz(x); c.sok = 0; } c.vai = 0; if (P.cmd === c) esquerda(); }
  if (k === 'fe') { const t = v('ce'); try { await rpc('rascunho', { p: P.id, tipo: 'regra', assunto: 'Regra: ' + P.cmd.a, texto: '- ' + t.replace(/\s+/g, ' ') }); P.cmd.ens = t; avisa('Virou rascunho. Aprove e peça para ela fazer de novo.', 5000); await pulso(); esquerda(); } catch (x) { avisa(traduz(x)); } }
  if (k === 'fp') { const f = v('pa'), c = e.submitter?.value !== '0', pr = P.prova = { f, c, r: '', vai: 1 }, as = P.W.get(f)?.t.match(/^# (.+)/)?.[1] || f.split('/').pop().replace(/\.\w+$/, '').replace(/-/g, ' '); esquerda(); try { await garante(); const me = c ? [{ x: f, t: P.W.get(f).t.split('\n# Texto original')[0].slice(0, 6000) }] : []; pr.r = await Motor.pergunta([{ role: 'system', content: sistema(P.W, me) }, { role: 'user', content: `Faça um resumo sobre ${as}, em até 8 frases.` }], { urgente: 1, max: 420, temp: .2, aoEscrever: t => { pr.r = t; if (P.prova === pr && $('pr')) $('pr').textContent = t; } }); } catch (x) { pr.r = traduz(x); } pr.vai = 0; if (P.prova === pr) esquerda(); }
});

/* ================= cliques ================= */
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if ('fecha' in d) D.close(); if (!P.id) return;
  if (d.a === 'pasta' || d.a === 'novo') { if (D.open) D.close(); if (P.m !== 'criar') modo('criar'); if (d.a === 'novo') novoArquivo(); else $('fdir').click(); } if (d.a === 'comeco') { if (D.open) D.close(); comeco(); }
  if (d.m) modo(d.m); if (d.lg) guardaLicao(+d.lg); if (d.lm) { P.chat[d.lm].l.muda = 1; papo(); } if (d.ln) { const m = P.chat[d.ln], i = P.chat.indexOf(m); m.l.fim = 1; m.t = 'Beleza, não guardei.'; papo(); const q = P.chat[i - 1]?.t; if (q && !P.sinal) responde(q); } if (d.fala) dizVoz(P.chat[d.fala].t).finally(botoesDeFala); if (d.copia) navigator.clipboard.writeText(P.chat[d.copia].t).then(() => avisa('Copiado'), () => avisa('Este navegador não deixou copiar.')); if (d.nova && !P.sinal) { const m = P.chat[d.nova]; Voz.para(); P.chat.splice(+d.nova, 1); responde(m.p, 1); }
  if (d.gosto) gosto(+d.gosto, 1); if (d.desgosto) gosto(+d.desgosto, -1); if (d.corn) { P.chat[d.corn].corrige = 0; papo(); } if (d.sug) { $('perg').value = d.sug; $('fala').requestSubmit(); } if (d.esq) esquece(d.esq); if (d.tt) { P.tt = d.tt; esquerda(); } if (d.f) abre(d.f); if (d.p != null) { P.fech[d.p] = !P.fech[d.p]; arv(); }
  if (d.x) { P.abas = P.abas.filter(x => x !== d.x); if (P.at === d.x) P.at = P.abas.at(-1) || ''; arv(); abas(); ed(); } if (d.c) { P.con = d.c; con(); if (d.c === 'reg') registro(); } if (d.v) tela(d.v);
  if (d.ap) aprova(+d.ap); if (d.jo && await pergunta('Jogar o rascunho fora?', 'Ela não vai guardar isso. Não dá para desfazer.', 'Jogar fora')) { try { await rpc('rascunho_fim', { p: P.id, qual: +d.jo, aprovado: false }); await pulso(); } catch (x) { avisa(traduz(x)); } }
  if (d.nota && P.cmd && !P.cmd.n) { const c = P.cmd; c.n = d.nota; esquerda(); try { await rpc('nota', { p: P.id, assunto: c.a, nota: d.nota, pedido: c.p, resposta: c.r }); await pulso(); } catch (x) { c.n = ''; avisa(traduz(x)); esquerda(); } }
  if (d.pct != null) { const v = +d.pct; try { if (v) { loc.poe('pct', v); await garante(); } loc.poe('ajuda' + P.id, v); if (ajudando) { ajudando.fim = 1; sinalT?.abort(); setTimeout(() => ajuda(), 4500); } else ajuda(); if (!v) rpc('batida', { p: P.id, quanto: 0 }).catch(() => 0); } catch (x) { avisa(traduz(x), 5000); } esquerda(); }
});
$('salvar').onclick = () => salva(); $('terminei').onclick = terminar; $('testar').onclick = () => modo('testar'); $('rodar').onclick = rodaTestes; $('baixar').onclick = telaBaixar; $('equipe').onclick = equipe; $('novo').onclick = novoArquivo; $('inicio').onclick = () => projetos();
$('jq').onchange = () => { P.chat.push({ q: '', t: 'Agora testando: ' + $('jq').selectedOptions[0].textContent + '. ' + notaFonte() }); papo(); };
$('subir').onclick = () => $('fdir').click();
$('anexar').onclick = () => dlg(`${G}<h2>Anexar ao servidor</h2><p>Esta parte liga quando o servidor de vocês existir. Ele vai mostrar um código, vocês digitam aqui, dão permissão, e o Cortex manda a versão pronta e testada.</p><p class="m">Até lá, use Baixar tudo para levar a versão pronta.</p><div class="fimd">${FECHA}</div></div>`);
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 's') { e.preventDefault(); if (P.id && !D.open) salva(); } });
addEventListener('beforeunload', e => { if (P.id && sujos().length) e.preventDefault(); });

/* ================= começo ================= */
let trocaSenha = /type=recovery/.test(location.hash);
sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') { trocaSenha = 1; setTimeout(() => telaLogin('nova'), 0); } if (ev === 'SIGNED_OUT' && eu) { eu = null; setTimeout(() => telaLogin(), 0); } });
(async () => { const id = location.hash.slice(1), s = (await sb.auth.getSession()).data.session; if (trocaSenha && s) return telaLogin('nova'); if (!s) return telaLogin(); await projetos(); if (/^[0-9a-f-]{36}$/.test(id) && perfil?.projetos.some(p => p.id === id && !p.apagado_em)) abreProjeto(id); })();
