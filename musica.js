// MONSTRY X — músicas originais (geradas no próprio navegador), player e animações leves.
(() => {
  const catalog = document.getElementById('catalogo');
  if (!catalog) return;
  const get = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const set = (key, value) => { try { localStorage.setItem(key, value); } catch { /* sem armazenamento */ } };
  const el = (tag, text, className) => { const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node; };

  // ---------- As faixas (16 passos por compasso, notas em número MIDI) ----------
  const FAIXAS = [
    {id: 'arquivo', nome: 'Arquivo Monarch', clima: 'Misterioso e calmo', bpm: 84, pad: 'sawtooth', lead: 'sine',
      acordes: [[57, 60, 64], [53, 57, 60], [55, 60, 64], [52, 55, 59]], baixo: 'x.......x.....x.',
      melodia: [[[0, 76, 6], [8, 72, 6]], [[4, 69, 8]], [[0, 79, 4], [6, 76, 4], [12, 74, 4]], [[0, 71, 12]]],
      bumbo: 'x.....x.........', caixa: '................', prato: '........x.......', tom: '..............x.'},
    {id: 'marcha', nome: 'Marcha dos Titãs', clima: 'Grandioso', bpm: 108, pad: 'sawtooth', lead: 'square',
      acordes: [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]], baixo: 'x...x...x...x.x.',
      melodia: [[[0, 62, 3], [4, 65, 3], [8, 69, 6]], [[0, 70, 4], [6, 69, 2], [8, 65, 6]], [[0, 67, 3], [4, 72, 3], [8, 76, 6]], [[0, 73, 4], [8, 69, 8]]],
      bumbo: 'x.......x.......', caixa: '....x.x.....x.xx', prato: 'x...x...x...x...', tom: '............x.x.'},
    {id: 'alerta', nome: 'Alerta Máximo', clima: 'Tenso, um Titã se aproxima', bpm: 138, pad: 'square', lead: 'sawtooth',
      acordes: [[52, 55, 59], [52, 55, 58], [53, 56, 60], [51, 54, 58]], baixo: 'x.x.x.x.x.x.x.x.',
      melodia: [[[0, 76, 2], [4, 76, 2], [8, 79, 4]], [[0, 75, 2], [4, 75, 2], [8, 78, 4]], [[0, 77, 2], [3, 80, 2], [6, 77, 2], [8, 84, 6]], [[0, 82, 4], [8, 75, 8]]],
      bumbo: 'x...x...x...x...', caixa: '....x.......x...', prato: 'xxxxxxxxxxxxxxxx', tom: '................'},
    {id: 'ilha', nome: 'Ilha da Caveira', clima: 'Tambores da selva', bpm: 116, pad: 'triangle', lead: 'triangle',
      acordes: [[50, 57, 62], [50, 57, 60], [48, 55, 60], [50, 57, 62]], baixo: 'x..x..x.x..x..x.',
      melodia: [[[2, 74, 2], [6, 77, 2], [10, 74, 4]], [[0, 72, 4], [8, 69, 4]], [[2, 72, 2], [6, 76, 2], [10, 79, 4]], [[0, 74, 10]]],
      bumbo: 'x..x..x.x..x....', caixa: '................', prato: '..x...x...x...x.', tom: 'x.xx.x.xx.xx.xxx'},
    {id: 'mothra', nome: 'Voo da Mothra', clima: 'Leve e brilhante', bpm: 96, pad: 'sine', lead: 'triangle',
      acordes: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], baixo: 'x.......x.......',
      melodia: [[[0, 72, 2], [2, 76, 2], [4, 79, 2], [6, 84, 6], [12, 83, 4]], [[0, 81, 6], [8, 76, 8]], [[0, 77, 2], [2, 81, 2], [4, 84, 4], [10, 81, 6]], [[0, 79, 8], [8, 74, 8]]],
      bumbo: '................', caixa: '................', prato: '....x.......x...', tom: '................'},
    {id: 'mecha', nome: 'Protocolo Mecha', clima: 'Eletrônico, batalha de robôs', bpm: 126, pad: 'square', lead: 'square',
      acordes: [[45, 52, 57], [45, 52, 57], [41, 48, 53], [43, 50, 55]], baixo: 'x.xx..x.x.xx..xx',
      melodia: [[[0, 69, 1], [3, 72, 1], [6, 76, 1], [10, 72, 1], [12, 81, 3]], [[0, 69, 1], [3, 72, 1], [6, 76, 3]], [[0, 65, 1], [3, 69, 1], [6, 72, 1], [10, 77, 4]], [[0, 67, 2], [4, 71, 2], [8, 74, 2], [12, 79, 4]]],
      bumbo: 'x...x...x..xx...', caixa: '....x.......x..x', prato: '..x...x...x...x.', tom: '................'},
    {id: 'abismo', nome: 'Abismo Profundo', clima: 'Fundo do mar, lento e sombrio', bpm: 72, pad: 'sine', lead: 'triangle',
      acordes: [[45, 48, 52], [43, 46, 50], [41, 45, 48], [40, 44, 47]], baixo: 'x.......x.......',
      melodia: [[[0, 69, 8], [8, 67, 8]], [[0, 65, 8], [8, 67, 6]], [[0, 64, 6], [8, 60, 8]], [[0, 64, 12]]],
      bumbo: 'x.......x.......', caixa: '................', prato: '................', tom: '............x...'},
    {id: 'vulcao', nome: 'Vulcão em Fúria', clima: 'Pesado e acelerado', bpm: 150, pad: 'sawtooth', lead: 'sawtooth',
      acordes: [[40, 47, 52], [40, 47, 52], [38, 45, 50], [41, 48, 53]], baixo: 'xxx.xxx.xxx.xxx.',
      melodia: [[[0, 64, 2], [2, 64, 2], [4, 67, 2], [8, 71, 6]], [[0, 64, 2], [2, 64, 2], [4, 66, 2], [8, 69, 6]], [[0, 62, 2], [2, 62, 2], [4, 65, 2], [8, 69, 6]], [[0, 65, 2], [4, 68, 2], [8, 72, 8]]],
      bumbo: 'x.x.x.x.x.x.x.xx', caixa: '....x.......x...', prato: 'x.x.x.x.x.x.x.x.', tom: '..............xx'},
    {id: 'neon', nome: 'Neon de Tóquio', clima: 'Cidade acesa, ritmo leve', bpm: 120, pad: 'square', lead: 'square',
      acordes: [[48, 52, 55], [53, 57, 60], [55, 59, 62], [52, 55, 59]], baixo: '..x...x...x...x.',
      melodia: [[[0, 72, 2], [2, 76, 2], [4, 79, 2], [6, 76, 2], [8, 72, 4]], [[0, 77, 2], [2, 81, 2], [4, 77, 2], [8, 72, 6]], [[0, 79, 2], [2, 83, 2], [4, 79, 2], [8, 74, 6]], [[0, 76, 2], [2, 79, 2], [4, 83, 4], [10, 79, 4]]],
      bumbo: 'x...x...x...x...', caixa: '....x.......x...', prato: '..x...x...x...x.', tom: '................'},
    {id: 'triunfo', nome: 'Rei dos Monstros', clima: 'Heroico e vitorioso', bpm: 100, pad: 'sawtooth', lead: 'square',
      acordes: [[48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60]], baixo: 'x.......x.......',
      melodia: [[[0, 67, 4], [4, 72, 4], [8, 76, 8]], [[0, 74, 4], [4, 71, 4], [8, 67, 8]], [[0, 69, 4], [4, 72, 4], [8, 76, 4], [12, 81, 4]], [[0, 77, 6], [6, 76, 2], [8, 72, 8]]],
      bumbo: 'x.......x...x...', caixa: '........x.......', prato: 'x...x...x...x...', tom: '............x.x.'},
    {id: 'eclipse', nome: 'Eclipse Cósmico', clima: 'Estranho, vindo do espaço', bpm: 110, pad: 'square', lead: 'sawtooth',
      acordes: [[47, 50, 54], [46, 50, 53], [44, 47, 51], [45, 49, 52]], baixo: 'x..x..x...x..x..',
      melodia: [[[0, 78, 3], [4, 77, 3], [8, 74, 8]], [[0, 77, 3], [4, 74, 3], [8, 71, 8]], [[0, 75, 3], [4, 78, 3], [8, 83, 6]], [[0, 81, 4], [8, 78, 8]]],
      bumbo: 'x.....x...x.....', caixa: '............x...', prato: '....x...x...x...', tom: '..x.......x.....'},
    {id: 'amanhecer', nome: 'Calmaria Pós-Batalha', clima: 'Suave, o dia depois', bpm: 68, pad: 'sine', lead: 'sine',
      acordes: [[55, 59, 62], [52, 55, 59], [48, 52, 55], [50, 54, 57]], baixo: 'x...............',
      melodia: [[[0, 79, 6], [8, 83, 8]], [[0, 79, 4], [6, 76, 4], [12, 74, 4]], [[0, 76, 8], [8, 72, 8]], [[0, 74, 6], [8, 71, 8]]],
      bumbo: '................', caixa: '................', prato: '................', tom: '................'},
  ];
  const BASE = FAIXAS.length, LEN = 256; // LEN: passos de uma volta da música gerada
  const MODOS = [['lista', '🔁 Lista'], ['uma', '🔂 Repetir uma'], ['aleatorio', '🔀 Aleatório']];
  const fmt = t => { t = Math.max(0, Math.floor(t || 0)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };

  let ligada = (get('mx-musica') || (get('mx-som') === 'off' ? 'off' : 'on')) === 'on'; // música no catálogo
  // Mod ativo (só dados): pode mudar a música ao abrir. A posição que a pessoa já guardou continua valendo.
  const modM = (() => { try { const t = JSON.parse(get('mx-mod-ativo') || 'null')?.theme; return t && typeof t === 'object' ? t : {}; } catch { return {}; } })();
  if (modM.musica_ligada === 'sim') ligada = true; else if (modM.musica_ligada === 'nao') ligada = false;
  let manual = false; // a pessoa deu play na página de música
  let pausa = false; // a pessoa pausou na página de música (a música do site volta a tocar se ela ligar de novo)
  // Onde a pessoa parou: guardado no aparelho, para continuar daí quando voltar ao site.
  let retoma = null;
  try { const s = JSON.parse(get('mx-pos') || 'null'); if (s && typeof s.t === 'number' && /^[a-z0-9]{3,16}$/.test(s.id || '')) retoma = {id: s.id, t: Math.max(0, s.t)}; } catch { /* sem posição guardada */ }
  let faixa = Math.max(0, FAIXAS.findIndex(f => f.id === (retoma?.id || (/^[a-z0-9]{3,16}$/.test(modM.musica_faixa || '') ? modM.musica_faixa : get('mx-faixa')))));
  let ctx = null, master = null, ruido = null, timer = null, noCatalogo = false, passo = 0, proxima = 0, microfones = 0, caladoAte = 0;
  let modo = MODOS.some(m => m[0] === (modM.musica_modo || get('mx-modo'))) ? (modM.musica_modo || get('mx-modo')) : 'lista', escolhido = false, trocasProntas = false, arrasta = 0, guardadoEm = 0;
  if (retoma && FAIXAS[faixa].id === retoma.id && FAIXAS[faixa].bpm) passo = Math.floor(retoma.t * FAIXAS[faixa].bpm / 15 / 16) * 16;

  // ---------- Instrumentos ----------
  const hz = midi => 440 * 2 ** ((midi - 69) / 12);
  function voz(midi, start, length, peak, type, cutoff) {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.value = hz(midi);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + Math.min(length * 0.2, 0.25));
    gain.gain.setTargetAtTime(0.0001, start + length * 0.7, length * 0.12);
    let node = osc;
    if (cutoff) { const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = cutoff; node.connect(filter); node = filter; }
    node.connect(gain); gain.connect(master);
    osc.start(start); osc.stop(start + length + 0.2);
  }
  function tambor(start, peak, de, para, length) {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.frequency.setValueAtTime(de, start); osc.frequency.exponentialRampToValueAtTime(para, start + length * 0.7);
    gain.gain.setValueAtTime(peak, start); gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain); gain.connect(master); osc.start(start); osc.stop(start + length + 0.02);
  }
  function agenda() {
    const f = FAIXAS[faixa], tempo = 15 / f.bpm; // um passo = semicolcheia
    const adiante = document.hidden ? 2.5 : 0.4;
    while (proxima < ctx.currentTime + adiante) {
      const compasso = Math.floor(passo / 16) % f.acordes.length, i = passo % 16, acorde = f.acordes[compasso];
      if (i === 0) for (const midi of acorde) voz(midi, proxima, tempo * 16, 0.055, f.pad, 900);
      if (f.baixo[i] === 'x') voz(acorde[0] - 12, proxima, tempo * 1.8, 0.26, 'triangle');
      // a melodia descansa uma volta a cada quatro, para não cansar
      if (Math.floor(passo / 64) % 4 !== 3) for (const [onde, midi, dura] of f.melodia[compasso]) if (onde === i) voz(midi, proxima, tempo * dura, f.lead === 'sine' || f.lead === 'triangle' ? 0.17 : 0.08, f.lead, 2600);
      if (f.bumbo[i] === 'x') tambor(proxima, 0.6, 130, 42, 0.35);
      if (f.tom[i] === 'x') tambor(proxima, 0.3, 190, 90, 0.22);
      if (f.caixa[i] === 'x') tambor(proxima, 0.26, 240, 110, 0.16); // caixa tonal, sem chiado
      proxima += tempo; passo += 1;
    }
  }

  // Não toca por cima de dublagem, voz, rugido, áudio, vídeo ou gravação.
  const tocando = new Set();
  const ocupado = () => microfones > 0 || Date.now() < caladoAte || window.speechSynthesis?.speaking || [...document.querySelectorAll('audio, video')].some(m => !m.paused && !m.ended && !m.muted) || tocando.size > 0;
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...args) {
    const done = () => tocando.delete(this);
    tocando.add(this);
    for (const name of ['pause', 'ended', 'error', 'emptied']) this.addEventListener(name, done, {once: true});
    const result = play.apply(this, args); result?.catch?.(done); atualiza(); return result;
  };
  const media = navigator.mediaDevices;
  if (media?.getUserMedia) {
    const original = media.getUserMedia.bind(media);
    media.getUserMedia = async constraints => {
      const stream = await original(constraints);
      if (constraints?.audio) for (const track of stream.getAudioTracks()) {
        microfones += 1; atualiza();
        const stop = track.stop.bind(track); let solto = false;
        track.stop = () => { if (!solto) { solto = true; microfones -= 1; } stop(); atualiza(); };
      }
      return stream;
    };
  }

  // ---------- Trocas feitas pela equipe (áudio e nome de cada faixa) ----------
  let client = null, staff = false, ocupadoTroca = false;
  const trocas = new Map(); // id -> {nome, path}
  const nomeDe = f => trocas.get(f.id)?.nome || f.nome;
  const urlDe = f => { const path = trocas.get(f.id)?.path; if (!path) return null; if (client) return client.storage.from('musicas').getPublicUrl(path).data.publicUrl; return window.MONSTRY_SUPABASE_URL ? `${window.MONSTRY_SUPABASE_URL}/storage/v1/object/public/musicas/${path}` : null; };
  const arq = new Audio(); arq.loop = false; arq.preload = 'none';
  let aviso = '';

  // ---------- Botão no catálogo ----------
  const botao = el('button', '', 'chip music-button'); botao.type = 'button'; botao.id = 'musicButton';
  botao.innerHTML = '<i class="eq" aria-hidden="true"><b></b><b></b><b></b></i><span></span>';
  const controle = id => { const input = el('input'); input.type = 'range'; input.min = 0; input.max = 100; input.id = id; input.setAttribute('aria-label', 'Volume da música'); input.value = get('mx-volume') ?? (/^\d{1,3}$/.test(String(modM.musica_volume ?? '')) && +modM.musica_volume <= 100 ? modM.musica_volume : 70); return input; };
  const volume = controle('musicVolume');
  // Botão fixo para ligar ou desligar a música em qualquer parte do site.
  const flutua = el('button', '', 'chip music-float'); flutua.type = 'button'; flutua.id = 'musicFloat';
  flutua.innerHTML = '<i class="eq" aria-hidden="true"><b></b><b></b><b></b></i><span></span>'; flutua.addEventListener('click', () => botao.click()); document.body.append(flutua);
  const bar = el('div', '', 'music-bar'); bar.append(botao, volume);
  catalog.querySelector('.catalog-tabs').before(bar);

  // ---------- Página de música ----------
  const player = document.getElementById('playerBox');
  let principal = null, lista = null, agora = null, volume2 = null, seek = null, tempo = null, modoBtn = null;
  const escolher = (index, inicio = true) => {
    faixa = (index + FAIXAS.length) % FAIXAS.length; escolhido = true; set('mx-faixa', FAIXAS[faixa].id);
    if (inicio) { passo = 0; retoma = null; if (arq.dataset.id === FAIXAS[faixa].id) arq.currentTime = 0; }
    if (ctx) proxima = ctx.currentTime + 0.1;
  };
  const sorteia = () => { if (FAIXAS.length < 2) return faixa; let n; do n = Math.floor(Math.random() * FAIXAS.length); while (n === faixa); return n; };
  const seguinte = () => modo === 'aleatorio' ? sorteia() : faixa + 1;
  function tocar(index, inicio = true) {
    local?.pause();
    escolher(index, inicio); manual = true; pausa = false; caladoAte = 0; acorda(); atualiza();
  }
  // Posição atual da faixa, em segundos.
  const duracao = f => urlDe(f) || f.extra ? (isFinite(arq.duration) && arq.dataset.id === f.id ? arq.duration : 0) : LEN * 15 / f.bpm;
  const posicao = f => {
    if (urlDe(f) || f.extra) return arq.dataset.id === f.id && (arq.currentTime > 0 || !retoma) ? arq.currentTime : retoma?.id === f.id ? retoma.t : 0;
    return Math.min(passo, LEN) * 15 / f.bpm;
  };
  function guardaPos(forca) {
    if (retoma && !trocasProntas && !FAIXAS.some(f => f.id === retoma.id)) return; // faixa enviada ainda não carregou
    if (!forca && Date.now() - guardadoEm < 1000) return;
    guardadoEm = Date.now(); const f = FAIXAS[faixa];
    set('mx-pos', JSON.stringify({id: f.id, t: Math.round(posicao(f) * 10) / 10}));
  }
  function vaiPara(t) {
    const f = FAIXAS[faixa];
    if (urlDe(f) || f.extra) { if (arq.dataset.id === f.id && arq.readyState > 0) arq.currentTime = t; else retoma = {id: f.id, t}; }
    else { passo = Math.round(t * f.bpm / 15 / 16) * 16; if (ctx) proxima = ctx.currentTime + 0.1; } // a música gerada começa sempre no início de um compasso
    guardaPos(true); atualiza();
  }
  arq.addEventListener('loadedmetadata', () => { if (retoma && retoma.id === arq.dataset.id) { arq.currentTime = Math.min(retoma.t, Math.max(0, (arq.duration || 0) - 1)); retoma = null; } });
  arq.addEventListener('ended', () => { if (modo === 'uma') { arq.currentTime = 0; play.call(arq).catch(() => {}); } else { escolher(seguinte()); atualiza(); } });
  let local = null;
  const MAXIMO = 10 * 1024 * 1024;
  const TIPOS = {mp3: 'audio/mpeg', m4a: 'audio/mp4', mp4: 'audio/mp4', ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/ogg', wav: 'audio/wav', webm: 'audio/webm', aac: 'audio/aac'};
  const EXT = {'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/webm': 'webm', 'audio/aac': 'aac'};
  const diz = text => { aviso = text; const node = document.getElementById('trackStatus'); if (node) node.textContent = text; };
  const erro = e => /^MX:/.test(e?.message || '') ? e.message.slice(4).trim() : /mx_track|bucket not found|schema cache/i.test(e?.message || '') ? 'Falta rodar o musicas.sql no Supabase.' : 'Não deu certo. Tente de novo.';
  async function trocarAudio(f, file) {
    if (ocupadoTroca) return;
    const tipo = TIPOS[file.name.split('.').pop().toLowerCase()] || (EXT[file.type] ? file.type : null);
    if (!tipo) return diz('Esse arquivo não é um áudio aceito. Use MP3, M4A, OGG, WAV, WEBM ou AAC.');
    if (file.size > MAXIMO) return diz('O áudio passou de 10 MB. Use um arquivo menor.');
    ocupadoTroca = true; diz('Enviando…');
    try {
      const bucket = client.storage.from('musicas'), path = `${f.id}/${crypto.randomUUID()}.${EXT[tipo]}`;
      const up = await bucket.upload(path, new Blob([file], {type: tipo}), {contentType: tipo}); if (up.error) throw up.error;
      const {data: antigo, error} = await client.rpc('mx_track_audio', {p_track: f.id, p_path: path});
      if (error) { await bucket.remove([path]); throw error; }
      if (antigo) await bucket.remove([antigo]);
      trocas.set(f.id, {...trocas.get(f.id), path}); aviso = 'Música trocada!'; refaz();
    } catch (e) { diz(erro(e)); } finally { ocupadoTroca = false; }
  }
  const MAXEXTRA = 30;
  async function adicionar(file) {
    if (ocupadoTroca) return;
    const tipo = TIPOS[file.name.split('.').pop().toLowerCase()] || (EXT[file.type] ? file.type : null);
    if (!tipo) return diz('Esse arquivo não é um áudio aceito. Use MP3, M4A, OGG, WAV, WEBM ou AAC.');
    if (file.size > MAXIMO) return diz('O áudio passou de 10 MB. Use um arquivo menor.');
    if (FAIXAS.length - BASE >= MAXEXTRA) return diz(`Já tem ${MAXEXTRA} músicas extras. Remova alguma antes.`);
    const nome = (prompt('Nome da nova música:', file.name.replace(/\.[^.]+$/, '').slice(0, 40)) || '').trim().slice(0, 40);
    if (!nome) return diz('A música precisa de um nome.');
    ocupadoTroca = true; diz('Enviando…');
    const id = 'x' + [...crypto.getRandomValues(new Uint8Array(4))].map(b => b.toString(16).padStart(2, '0')).join('');
    const bucket = client.storage.from('musicas'), path = `${id}/${crypto.randomUUID()}.${EXT[tipo]}`;
    try {
      const up = await bucket.upload(path, new Blob([file], {type: tipo}), {contentType: tipo}); if (up.error) throw up.error;
      const {error} = await client.rpc('mx_track_add', {p_id: id, p_nome: nome, p_path: path});
      if (error) { await bucket.remove([path]); throw error; }
      aviso = 'Música adicionada!'; ocupadoTroca = false; await carregaTrocas();
    } catch (e) { diz(erro(e)); } finally { ocupadoTroca = false; }
  }
  async function removerExtra(f) {
    if (ocupadoTroca || !confirm(`Remover a música "${nomeDe(f)}" para todo mundo?`)) return; ocupadoTroca = true; diz('Removendo…');
    try {
      const {data: antigo, error} = await client.rpc('mx_track_remove', {p_id: f.id}); if (error) throw error;
      if (antigo) await client.storage.from('musicas').remove([antigo]);
      aviso = 'Música removida.'; ocupadoTroca = false; await carregaTrocas();
    } catch (e) { diz(erro(e)); } finally { ocupadoTroca = false; }
  }
  async function voltarOriginal(f) {
    if (ocupadoTroca) return; ocupadoTroca = true; diz('Voltando…');
    try {
      const {data: antigo, error} = await client.rpc('mx_track_audio', {p_track: f.id, p_path: null}); if (error) throw error;
      if (antigo) await client.storage.from('musicas').remove([antigo]);
      trocas.set(f.id, {...trocas.get(f.id), path: null}); aviso = 'Voltou para a música original.'; refaz();
    } catch (e) { diz(erro(e)); } finally { ocupadoTroca = false; }
  }
  async function renomear(f) {
    const novo = prompt('Novo nome da faixa (deixe vazio para voltar ao original):', nomeDe(f));
    if (novo === null || ocupadoTroca) return; ocupadoTroca = true; diz('Salvando…');
    try {
      const {error} = await client.rpc('mx_track_nome', {p_track: f.id, p_nome: novo}); if (error) throw error;
      trocas.set(f.id, {...trocas.get(f.id), nome: novo.trim() || null}); aviso = 'Nome salvo!'; refaz();
    } catch (e) { diz(erro(e)); } finally { ocupadoTroca = false; }
  }
  function desenhaLista() {
    if (!lista) return;
    lista.replaceChildren();
    FAIXAS.forEach((f, index) => {
      const item = el('li'); const choose = el('button', '', 'track'); choose.type = 'button'; choose.dataset.faixa = f.id;
      choose.append(el('b', `${String(index + 1).padStart(2, '0')}`, 'no-i18n'), el('strong', nomeDe(f), trocas.get(f.id)?.nome ? 'no-i18n' : ''), el('small', trocas.get(f.id)?.path ? 'Música enviada pela equipe' : f.clima));
      choose.addEventListener('click', () => tocar(index)); item.append(choose);
      if (staff) {
        const box = el('div', '', 'track-admin');
        const input = el('input'); input.type = 'file'; input.accept = 'audio/*,.mp3,.m4a,.ogg,.wav,.webm,.aac'; input.hidden = true; input.dataset.faixa = f.id; input.className = 'track-file';
        input.addEventListener('change', () => { if (input.files[0]) trocarAudio(f, input.files[0]); input.value = ''; });
        const troca = el('button', '🎵 Trocar música', 'chip track-swap'); troca.type = 'button'; troca.addEventListener('click', () => input.click());
        const nome = el('button', '✏️ Nome', 'chip track-name'); nome.type = 'button'; nome.addEventListener('click', () => renomear(f));
        box.append(troca, nome, input);
        if (f.extra) { const tira = el('button', '🗑 Remover', 'chip track-remove'); tira.type = 'button'; tira.addEventListener('click', () => removerExtra(f)); box.append(tira); }
        else if (trocas.get(f.id)?.path) { const volta = el('button', '↩ Original', 'chip track-reset'); volta.type = 'button'; volta.addEventListener('click', () => voltarOriginal(f)); box.append(volta); }
        item.append(box);
      }
      lista.append(item);
    });
    if (staff) {
      const mais = el('div', '', 'track-add'), novo = el('input'); novo.type = 'file'; novo.accept = 'audio/*,.mp3,.m4a,.ogg,.wav,.webm,.aac'; novo.hidden = true; novo.id = 'trackNew';
      novo.addEventListener('change', () => { if (novo.files[0]) adicionar(novo.files[0]); novo.value = ''; });
      const btn = el('button', '➕ Adicionar música', 'chip'); btn.type = 'button'; btn.id = 'trackAdd'; btn.addEventListener('click', () => novo.click());
      mais.append(btn, novo, el('small', `${FAIXAS.length - BASE} de ${MAXEXTRA} músicas extras`, 'no-i18n')); lista.after(mais);
    }
    if (staff) { const st = el('p', aviso, 'track-status'); st.id = 'trackStatus'; st.setAttribute('role', 'status'); lista.after(st); }
  }
  function refaz() {
    document.getElementById('trackStatus')?.remove(); desenhaLista();
    if (agora) { agora.dataset.atual = ''; }
    atualiza();
  }
  if (player) {
    agora = el('p', '', 'player-now'); agora.id = 'playerNow';
    const controls = el('div', '', 'player-controls');
    const anterior = el('button', '⏮', 'chip'); anterior.type = 'button'; anterior.setAttribute('aria-label', 'Faixa anterior'); anterior.addEventListener('click', () => tocar(faixa - 1));
    principal = el('button', '▶ Tocar', 'button button-primary'); principal.type = 'button'; principal.id = 'playerPlay';
    principal.addEventListener('click', () => { const tocando = tocandoAntes !== null && Date.now() - tAntes < 1500 ? tocandoAntes : tocandoDeVerdade(); if (tocando) { manual = false; pausa = true; atualiza(); } else tocar(faixa, false); });
    const proximaBtn = el('button', '⏭', 'chip'); proximaBtn.type = 'button'; proximaBtn.setAttribute('aria-label', 'Próxima faixa'); proximaBtn.addEventListener('click', () => tocar(faixa + 1));
    volume2 = controle('playerVolume');
    modoBtn = el('button', '', 'chip'); modoBtn.type = 'button'; modoBtn.id = 'playerModo';
    const mostraModo = () => { modoBtn.textContent = MODOS.find(m => m[0] === modo)[1]; modoBtn.setAttribute('aria-label', 'Modo de repetição'); };
    modoBtn.addEventListener('click', () => { modo = MODOS[(MODOS.findIndex(m => m[0] === modo) + 1) % MODOS.length][0]; set('mx-modo', modo); mostraModo(); });
    mostraModo();
    controls.append(anterior, principal, proximaBtn, modoBtn, volume2);
    const linha = el('div', '', 'player-seek');
    seek = el('input'); seek.type = 'range'; seek.min = 0; seek.max = 1000; seek.value = 0; seek.id = 'playerSeek'; seek.setAttribute('aria-label', 'Posição da música');
    tempo = el('span', '0:00 / --:--', 'player-time no-i18n');
    seek.addEventListener('input', () => { arrasta = Date.now(); const d = duracao(FAIXAS[faixa]); if (d > 0) vaiPara(seek.value / 1000 * d); });
    linha.append(seek, tempo);
    lista = el('ul', '', 'player-list'); lista.id = 'trackList';
    desenhaLista();
    // Música do próprio aparelho: toca só para a pessoa, não é enviada para o site.
    const own = el('div', '', 'player-own');
    const file = el('input'); file.type = 'file'; file.accept = 'audio/*'; file.id = 'ownMusic'; file.setAttribute('aria-label', 'Escolher música do aparelho');
    local = el('audio'); local.controls = true; local.loop = true; local.hidden = true; local.id = 'ownPlayer';
    file.addEventListener('change', () => { const chosen = file.files[0]; if (!chosen) return; if (local.src) URL.revokeObjectURL(local.src); manual = false; local.src = URL.createObjectURL(chosen); local.hidden = false; local.play().catch(() => {}); atualiza(); });
    own.append(el('h4', 'Tocar uma música do seu aparelho'), el('p', 'Ela toca só para você e não é enviada para o site.', 'flag-hint'), file, local);
    player.append(agora, controls, linha, lista, own);
  }

  function mostraPos() {
    if (!seek) return;
    const f = FAIXAS[faixa], d = duracao(f), p = posicao(f);
    tempo.textContent = `${fmt(p)} / ${d > 0 ? fmt(d) : '--:--'}`;
    seek.disabled = !(d > 0 || retoma);
    if (Date.now() - arrasta > 800) seek.value = d > 0 ? Math.min(1000, p / d * 1000) : 0;
  }
  let tocandoAntes = null, tAntes = 0;
  const tocandoDeVerdade = () => deveTocar() && (urlDe(FAIXAS[faixa]) ? !arq.paused : !!ctx && ctx.state === 'running');
  const deveTocar = () => (manual || (ligada && !pausa)) && !document.querySelector('.mx-intro') && !ocupado();
  function atualiza() {
    if (!FAIXAS[faixa].extra && !urlDe(FAIXAS[faixa]) && timer && passo >= LEN) { // acabou a volta da música gerada
      if (modo === 'uma') passo -= LEN; else escolher(seguinte());
    }
    const quer = deveTocar() && !(FAIXAS[faixa].extra && !urlDe(FAIXAS[faixa])), url = urlDe(FAIXAS[faixa]);
    arq.loop = false;
    if (url) { // faixa trocada pela equipe: toca o arquivo no lugar da música gerada
      if (arq.dataset.id !== FAIXAS[faixa].id || arq.dataset.url !== url) { arq.dataset.id = FAIXAS[faixa].id; arq.dataset.url = url; arq.src = url; } // só recarrega se a faixa ou o arquivo mudou
      arq.volume = volume.value / 100;
      if (quer && arq.paused) play.call(arq).catch(() => {}); // play original: não conta como "outro som tocando"
      if (!quer && !arq.paused) arq.pause();
    } else if (!arq.paused) { arq.pause(); arq.dataset.id = ''; arq.dataset.url = ''; }
    const audible = quer && (url ? !arq.paused : !!ctx && ctx.state === 'running');
    botao.querySelector('span').textContent = ligada ? 'Música ligada' : 'Música desligada';
    botao.setAttribute('aria-pressed', String(ligada));
    if (flutua) { flutua.setAttribute('aria-pressed', String(ligada)); flutua.querySelector('span').textContent = ligada ? 'Música ligada' : 'Música desligada'; }
    bar.classList.toggle('tocando', audible);
    if (principal) {
      const label = (manual || (ligada && !pausa)) ? '⏸ Pausar' : '▶ Tocar';
      if (principal.dataset.estado !== label) { principal.dataset.estado = label; principal.textContent = label; }
      if (agora.dataset.atual !== FAIXAS[faixa].id) {
        agora.dataset.atual = FAIXAS[faixa].id; agora.replaceChildren(el('small', 'FAIXA ESCOLHIDA'), el('strong', nomeDe(FAIXAS[faixa]), trocas.get(FAIXAS[faixa].id)?.nome ? 'no-i18n' : ''));
        lista.querySelectorAll('.track').forEach(t => t.classList.toggle('selected', t.dataset.faixa === FAIXAS[faixa].id));
      }
      player.classList.toggle('tocando', audible && (manual || (ligada && !pausa)));
    }
    mostraPos(); if (audible) guardaPos();
    if (!ctx) return;
    const sintetiza = audible && !url && !FAIXAS[faixa].extra;
    if (sintetiza && !timer) { proxima = ctx.currentTime + 0.1; agenda(); timer = setInterval(agenda, 120); }
    if (!sintetiza && timer) { clearInterval(timer); timer = null; }
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(sintetiza ? volume.value / 100 : 0, ctx.currentTime, audible ? 0.15 : 0.05);
  }
  // O navegador só libera som depois de um toque ou clique.
  function acorda() {
    if (!ligada && !manual) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!ctx) {
      ctx = new Audio(); master = ctx.createGain(); master.gain.value = 0;
      const limite = ctx.createDynamicsCompressor(); master.connect(limite); limite.connect(ctx.destination);
      ctx.onstatechange = atualiza;
    }
    if (ctx.state === 'suspended') ctx.resume().then(atualiza).catch(() => {});
    atualiza();
  }
  botao.addEventListener('click', () => { ligada = !ligada; pausa = false; if (!ligada) manual = false; set('mx-musica', ligada ? 'on' : 'off'); if (ligada) acorda(); else atualiza(); });
  for (const input of [volume, volume2].filter(Boolean)) input.addEventListener('input', () => {
    set('mx-volume', input.value); volume.value = input.value; if (volume2) volume2.value = input.value; atualiza();
  });
  // O primeiro toque no site liga a música do site; o botão Tocar/Pausar olha como estava antes desse toque.
  document.addEventListener('pointerdown', () => { tocandoAntes = tocandoDeVerdade(); tAntes = Date.now(); }, {capture: true});
  document.addEventListener('keydown', () => { tocandoAntes = tocandoDeVerdade(); tAntes = Date.now(); }, {capture: true});
  document.addEventListener('pointerdown', acorda, {capture: true});
  document.addEventListener('keydown', acorda, {capture: true});
  document.addEventListener('visibilitychange', () => { guardaPos(true); atualiza(); });
  addEventListener('pagehide', () => guardaPos(true));
  setInterval(atualiza, 500);
  new IntersectionObserver(([entry]) => { noCatalogo = entry.isIntersecting; atualiza(); }, {rootMargin: '-40% 0px -40% 0px'}).observe(catalog);
  let tentativasLista = 0;
  async function carregaTrocas() {
    // Visitante também ouve as músicas da equipe: pede a lista mesmo sem conta (e tenta de novo se falhar).
    let data = null, error = null;
    try {
      if (client) ({data, error} = await client.rpc('mx_track_list'));
      else if (window.MONSTRY_SUPABASE_URL && window.MONSTRY_SUPABASE_ANON_KEY) {
        const r = await fetch(`${window.MONSTRY_SUPABASE_URL}/rest/v1/rpc/mx_track_list`, {method: 'POST', headers: {apikey: window.MONSTRY_SUPABASE_ANON_KEY, Authorization: `Bearer ${window.MONSTRY_SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json'}, body: '{}'});
        if (r.ok) data = await r.json(); else error = {message: 'http ' + r.status};
      } else return;
    } catch (e) { error = e; }
    if (error) { if (tentativasLista++ < 4) setTimeout(carregaTrocas, 2500 * tentativasLista); return; } // musicas.sql ainda não rodado: segue com as músicas originais
    // Só na primeira carga vale voltar para a faixa salva; depois disso, adicionar música ou trocar nome nunca muda nem reinicia a que está tocando.
    const atual = !trocasProntas && !escolhido ? retoma?.id || FAIXAS[faixa].id : FAIXAS[faixa].id;
    trocas.clear(); FAIXAS.length = BASE;
    for (const row of data || []) {
      trocas.set(row.track_id, {nome: row.nome, path: row.path});
      if (row.extra) FAIXAS.push({id: row.track_id, nome: row.nome || 'Sem nome', clima: 'Música enviada pela equipe', extra: true});
    }
    faixa = Math.max(0, FAIXAS.findIndex(f => f.id === atual));
    trocasProntas = true; if (retoma && !FAIXAS.some(f => f.id === retoma.id)) retoma = null;
    refaz();
  }
  document.addEventListener('mx:profile', event => {
    client = event.detail.client; staff = ['ADM', 'Desenvolvedor'].includes(event.detail.profile?.role);
    refaz(); carregaTrocas();
  });
  // Nos aplicativos o som pode começar sem toque: tenta acordar ao abrir e quando a conta carrega (se o aparelho barrar, o primeiro toque liga).
  if (/MONSTRYXApp/.test(navigator.userAgent)) { setTimeout(acorda, 300); setTimeout(acorda, 2500); document.addEventListener('mx:profile', () => setTimeout(acorda, 600)); }
  setTimeout(() => { if (!trocasProntas) carregaTrocas(); }, 1200); // visitante: não espera conta
  window.mxFaixasBase = () => FAIXAS.slice(0, BASE).map(f => [f.id, f.nome]); // lista para o criador de mods
  window.mxSilenciar = segundos => { caladoAte = Date.now() + segundos * 1000; atualiza(); };
  window.mxMusica = () => ({ligada, manual, faixa: FAIXAS[faixa].id, tocando: deveTocar() && (urlDe(FAIXAS[faixa]) ? !arq.paused : !!ctx && ctx.state === 'running')});
  atualiza();

  // ---------- Animações: as seções aparecem conforme a página desce ----------
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('mx-visivel'); reveal.unobserve(entry.target); }
  }, {threshold: 0.05});
  document.querySelectorAll('.section-heading, .mod-card, .download-notice').forEach(node => { node.classList.add('mx-reveal'); reveal.observe(node); });
})();
