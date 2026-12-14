// MONSTRY X — trilha do catálogo (original, gerada no próprio navegador) e animações leves.
(() => {
  const catalog = document.getElementById('catalogo');
  if (!catalog) return;
  const get = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const set = (key, value) => { try { localStorage.setItem(key, value); } catch { /* sem armazenamento */ } };
  // Quem desligou o som na tela inicial começa sem música.
  let ligada = (get('mx-musica') || (get('mx-som') === 'off' ? 'off' : 'on')) === 'on';
  let ctx = null, master = null, timer = null, noCatalogo = false, passo = 0, proxima = 0, microfones = 0;

  const botao = document.createElement('button'); botao.type = 'button'; botao.id = 'musicButton'; botao.className = 'chip music-button';
  botao.innerHTML = '<i class="eq" aria-hidden="true"><b></b><b></b><b></b></i><span></span>';
  const volume = document.createElement('input'); volume.type = 'range'; volume.min = 0; volume.max = 100; volume.id = 'musicVolume'; volume.setAttribute('aria-label', 'Volume da música');
  volume.value = get('mx-volume') ?? 50;
  const bar = document.createElement('div'); bar.className = 'music-bar'; bar.append(botao, volume);
  catalog.querySelector('.catalog-tabs').before(bar);

  // Lá menor: quatro acordes, um baixo, uma batida grave e um sino de vez em quando.
  const ACORDES = [[220, 261.63, 329.63], [174.61, 220, 261.63], [196, 261.63, 329.63], [164.81, 196, 246.94]];
  const BAIXOS = [55, 43.65, 65.41, 41.2];
  const SINOS = [659.25, 523.25, 783.99, 493.88, 587.33, 880];
  const TEMPO = 0.6; // segundos por passo

  function note(freq, start, length, peak, type = 'sine', cutoff = 0) {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + Math.min(length * 0.3, 1));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    let node = osc;
    if (cutoff) { const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = cutoff; node.connect(filter); node = filter; }
    node.connect(gain); gain.connect(master);
    osc.start(start); osc.stop(start + length + 0.05);
  }
  function drum(start, peak) {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.frequency.setValueAtTime(110, start); osc.frequency.exponentialRampToValueAtTime(40, start + 0.25);
    gain.gain.setValueAtTime(peak, start); gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
    osc.connect(gain); gain.connect(master); osc.start(start); osc.stop(start + 0.5);
  }
  function agenda() {
    while (proxima < ctx.currentTime + 0.8) {
      const compasso = Math.floor(passo / 8) % 4, batida = passo % 8;
      if (batida === 0) {
        for (const freq of ACORDES[compasso]) note(freq, proxima, TEMPO * 8.5, 0.07, 'sawtooth', 700);
        note(BAIXOS[compasso], proxima, TEMPO * 8, 0.3, 'triangle');
      }
      if (batida === 0 || batida === 3) drum(proxima, batida ? 0.18 : 0.32);
      if (batida % 2 === 1 && (passo * 7) % 5 < 2) note(SINOS[(passo * 5) % SINOS.length], proxima, 1.6, 0.06);
      proxima += TEMPO; passo += 1;
    }
  }

  // Não toca por cima de dublagem, voz, áudio, vídeo ou gravação.
  const ocupado = () => microfones > 0 || window.speechSynthesis?.speaking || [...document.querySelectorAll('audio, video')].some(m => !m.paused && !m.ended && !m.muted) || tocando.size > 0;
  const tocando = new Set();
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

  const deveTocar = () => ligada && noCatalogo && !document.hidden && !document.querySelector('.mx-intro') && !ocupado();
  function atualiza() {
    const audible = !!ctx && ctx.state === 'running' && deveTocar();
    botao.querySelector('span').textContent = ligada ? 'Música ligada' : 'Música desligada';
    botao.setAttribute('aria-pressed', String(ligada));
    bar.classList.toggle('tocando', audible);
    if (!ctx) return;
    if (audible && !timer) { proxima = ctx.currentTime + 0.1; agenda(); timer = setInterval(agenda, 200); }
    if (!audible && timer) { clearInterval(timer); timer = null; }
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(audible ? (volume.value / 100) * 0.55 : 0, ctx.currentTime, audible ? 0.6 : 0.08);
  }
  // O navegador só libera som depois de um toque ou clique.
  function acorda() {
    if (!ligada) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!ctx) { ctx = new Audio(); master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination); ctx.onstatechange = atualiza; }
    if (ctx.state === 'suspended') ctx.resume().then(atualiza).catch(() => {});
    atualiza();
  }
  botao.addEventListener('click', () => { ligada = !ligada; set('mx-musica', ligada ? 'on' : 'off'); if (ligada) acorda(); else atualiza(); });
  volume.addEventListener('input', () => { set('mx-volume', volume.value); atualiza(); });
  document.addEventListener('pointerdown', acorda, {capture: true});
  document.addEventListener('keydown', acorda, {capture: true});
  document.addEventListener('visibilitychange', atualiza);
  setInterval(atualiza, 500);
  new IntersectionObserver(([entry]) => { noCatalogo = entry.isIntersecting; atualiza(); }, {rootMargin: '-40% 0px -40% 0px'}).observe(catalog);
  window.mxMusica = () => ({ligada, tocando: bar.classList.contains('tocando')});
  atualiza();

  // ---------- Animações: as seções aparecem conforme a página desce ----------
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('mx-visivel'); reveal.unobserve(entry.target); }
  }, {threshold: 0.05});
  document.querySelectorAll('.section-heading, .mod-card, .download-notice').forEach(node => { node.classList.add('mx-reveal'); reveal.observe(node); });
})();
