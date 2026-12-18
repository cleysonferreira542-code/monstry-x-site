// MONSTRY X — tela de início, no estilo de um arquivo Monarch sendo aberto. Aparece uma vez por visita.
(() => {
  try { if (sessionStorage.getItem('mx-intro')) return; } catch { /* sem armazenamento: mostra */ }
  try { if (JSON.parse(localStorage.getItem('mx-mod-ativo') || 'null')?.theme?.intro === 'pular') return; } catch { /* sem mod */ } // mod com "pular a abertura"
  if (location.hash.includes('access_token') || location.search.includes('code=')) return; // volta do e-mail de confirmação
  const el = (tag, text, className) => { const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node; };
  const many = (count, fn) => Array.from({length: count}, (_, i) => fn(i)).join('');
  const deco = (className, html) => { const node = el('div', '', className); node.setAttribute('aria-hidden', 'true'); if (html) node.innerHTML = html; return node; }; // só desenho fixo, sem dados de usuários

  // Mod ativo (só dados): pode mudar textos, cor e velocidade da abertura.
  const modI = (() => { try { const t = JSON.parse(localStorage.getItem('mx-mod-ativo') || 'null')?.theme; return t && typeof t === 'object' ? t : {}; } catch { return {}; } })();
  const textoMod = (v, max) => typeof v === 'string' && v.trim() && v.trim().length <= max && !/[<>&"`\\{}$\u0000-\u001f]/.test(v) ? v.trim() : '';
  const corMod = /^#[0-9a-fA-F]{6}$/.test(modI.inicio_cor || '') ? modI.inicio_cor : '';
  const screen = el('div', '', 'mx-intro mx-hud'); screen.setAttribute('role', 'dialog'); screen.setAttribute('aria-modal', 'true'); screen.setAttribute('aria-label', 'Abrindo o arquivo MONSTRY X');

  // Anéis centrais (desenho próprio em SVG).
  const ring = (r, width, dash, color, spin = '', op = 1) => `<circle class="${spin}" cx="200" cy="200" r="${r}" fill="none" stroke="${color}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ''} opacity="${op}"/>`;
  const core = el('div', '', 'hud-core');
  core.append(deco('hud-rings', `<svg viewBox="0 0 400 400">
    ${ring(196, 1, '', '#e33b42', '', .5)}${ring(186, 7, '96 26 30 26 180 40', '#e33b42', 'hud-spin')}
    ${ring(170, 2, '3 7', '#f1f3f5', 'hud-spin rev slow', .5)}${ring(153, 16, '130 90 60 30', '#a91f2b', 'hud-spin rev', .75)}
    ${ring(134, 2, '', '#e33b42', '', .8)}${ring(122, 8, '2 10', '#e33b42', 'hud-spin slow')}
    ${ring(106, 3, '210 60 40 60', '#f1f3f5', 'hud-spin fast', .8)}${ring(92, 1, '', '#e33b42', '', .6)}
    <g stroke="#e33b42" stroke-width="2" opacity=".8"><path d="M200 0V22M200 378V400M0 200H22M378 200H400"/></g>
    <g class="hud-spin slow" opacity=".7">${many(60, i => `<path d="M200 ${i % 5 ? 10 : 6}V${i % 5 ? 16 : 20}" stroke="${i % 5 ? '#f1f3f5' : '#e33b42'}" stroke-width="${i % 5 ? 1 : 2}" transform="rotate(${i * 6} 200 200)"/>`)}</g>
    <g class="hud-needle"><path d="M200 106L200 40" stroke="#f1f3f5" stroke-width="2.5"/><circle cx="200" cy="40" r="4" fill="#e33b42"/></g>
  </svg><div class="hud-sweep"></div>`));
  const center = el('div', '', 'hud-center');
  const percent = el('span', '0%', 'mx-intro-percent');
  const regs = el('p', '', 'hud-regs'); const regsNum = el('strong', '0'); regs.append(regsNum, el('span', 'REGISTROS'));
  const totalRegs = () => { try { return typeof creatures === 'object' ? new Set(Object.values(creatures).flat().map(c => c.id)).size : 0; } catch { return 0; } };
  let alvo = 0, contagem = null;
  function contar(para) { // número de registros subindo, como um contador de verdade
    clearInterval(contagem); const ini = Number(regsNum.textContent) || 0;
    if (fast || !para) { regsNum.textContent = para; return; }
    let t = 0; contagem = setInterval(() => { t += 1; regsNum.textContent = Math.round(ini + (para - ini) * Math.min(1, t / 20)); if (t >= 20) clearInterval(contagem); }, 40);
  }
  center.append(el('p', 'MONSTRY X', 'mx-intro-brand'), el('p', textoMod(modI.inicio_titulo, 24) || 'ARQUIVO MONARCH', textoMod(modI.inicio_titulo, 24) ? 'eyebrow no-i18n' : 'eyebrow'), percent, regs);
  core.append(center);

  // Painel esquerdo: ícones e barras.
  const hex = 'M20 3l15 8.5v17L20 37 5 28.5v-17z';
  const icons = [`<path d="${hex}"/><circle cx="20" cy="20" r="5"/>`, '<circle cx="20" cy="20" r="14"/><path d="M20 6v28M6 20h28"/>', '<path d="M20 5l16 29H4z"/><path d="M20 15v9"/>',
    '<path d="M5 30l8-14 7 9 6-15 9 20z"/>', '<circle cx="20" cy="20" r="15"/><circle cx="20" cy="20" r="8"/><circle cx="20" cy="20" r="2"/>', `<path d="${hex}"/><path d="M13 13l14 14M27 13L13 27"/>`];
  const left = deco('hud-side hud-left',
    `<div class="hud-icons">${icons.map(i => `<span><svg viewBox="0 0 40 40">${i}</svg></span>`).join('')}</div>
     <div class="hud-meters">${[82, 64, 93, 47, 71, 58].map((v, i) => `<div><em>S-0${i + 1}</em><u><i style="--v:${v}%;--d:${i * .25}s"></i></u></div>`).join('')}</div>`);

  // Painel direito: gráficos e o registro de inicialização.
  const right = el('div', '', 'hud-side hud-right');
  const log = el('ul', '', 'mx-intro-log');
  right.append(
    deco('hud-box', `<h4>ATIVIDADE SÍSMICA</h4><svg viewBox="0 0 220 70" preserveAspectRatio="none"><path class="hud-grid-line" d="M0 18H220M0 36H220M0 54H220"/><polyline class="hud-wave" points="0,50 18,46 30,52 44,30 56,58 70,40 86,44 100,12 112,60 126,38 142,42 156,22 170,50 186,36 200,44 220,28"/></svg>`),
    deco('hud-box hud-bars', many(14, i => `<i style="--v:${28 + (i * 37) % 70}%;--d:${i * .09}s"></i>`)),
    log);

  const top = deco('hud-frame hud-top', '<i></i><b></b><i></i>');
  const bottom = deco('hud-frame hud-bottom', '<i></i><b></b><i></i>');
  const counter = deco('hud-counter', `<strong>${totalRegs() || 'MX'}</strong><small>REGISTROS</small>`);

  const track = el('div', '', 'level-track'); const bar = el('div'); track.append(bar);
  const status = el('p', 'ACESSO RESTRITO', 'mx-intro-status');
  const enter = el('button', textoMod(modI.inicio_botao, 20) || 'Iniciar arquivo ▶', textoMod(modI.inicio_botao, 20) ? 'button button-primary no-i18n' : 'button button-primary'); enter.type = 'button';
  const skip = el('button', 'Pular', 'mx-intro-skip'); skip.type = 'button';
  const foot = el('div', '', 'hud-foot'); const sound = el('button', '', 'mx-intro-skip mx-intro-sound'); sound.type = 'button';
  const falaBtn = el('button', '', 'mx-intro-skip mx-intro-sound'); falaBtn.type = 'button';
  foot.append(track, status, enter, skip, sound, falaBtn);
  const stage = el('div', '', 'hud-stage'); stage.append(left, core, right);
  screen.append(top, counter, stage, foot, bottom);
  if (corMod) { // pinta a abertura com a cor do mod
    const escuro = '#' + [1, 3, 5].map(i => Math.round(parseInt(corMod.slice(i, i + 2), 16) * 0.68).toString(16).padStart(2, '0')).join('');
    screen.style.setProperty('--red', corMod); screen.style.setProperty('--red2', escuro);
    screen.querySelectorAll('[stroke="#e33b42"],[fill="#e33b42"]').forEach(n => { if (n.getAttribute('stroke') === '#e33b42') n.setAttribute('stroke', corMod); if (n.getAttribute('fill') === '#e33b42') n.setAttribute('fill', corMod); });
    screen.querySelectorAll('[stroke="#a91f2b"]').forEach(n => n.setAttribute('stroke', escuro));
  }
  document.body.append(screen); document.body.classList.add('modal-open');

  const lines = ['Iniciando o sistema...', 'Conectando ao arquivo...', 'Verificando credenciais...', 'Carregando os registros...', 'Calibrando sensores sísmicos...', 'Arquivo pronto.'];
  const fast = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pace = modI.inicio_ritmo === 'rapido' ? 650 : 1300; // tempo de cada etapa do carregamento, em milésimos de segundo

  // ---------- Som criado pelo próprio navegador (não usa música de filme) ----------
  let soundOn = true;
  try { soundOn = localStorage.getItem('mx-som') !== 'off'; } catch { /* segue ligado */ }
  let vozOn = true; // voz de boas-vindas ao entrar (escolha da pessoa, guardada neste navegador)
  try { vozOn = localStorage.getItem('mx-voz') !== 'off'; } catch { /* segue ligada */ }
  const paintVoz = () => { falaBtn.textContent = vozOn ? '🗣️ Voz de boas-vindas: ligada' : '🤐 Voz de boas-vindas: desligada'; falaBtn.setAttribute('aria-pressed', String(vozOn)); };
  let audio = null, master = null;
  const paintSound = () => { sound.textContent = soundOn ? '🔊 Som ligado' : '🔇 Som desligado'; sound.setAttribute('aria-pressed', String(soundOn)); };
  function note(freq, delay, length, volume = .12, type = 'sine') {
    if (!audio) return;
    const osc = audio.createOscillator(), gain = audio.createGain(), start = audio.currentTime + delay;
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(.0001, start); gain.gain.exponentialRampToValueAtTime(volume, start + .03);
    gain.gain.exponentialRampToValueAtTime(.0001, start + length);
    osc.connect(gain).connect(master); osc.start(start); osc.stop(start + length + .05);
  }
  function startMusic() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audio = new Ctx(); audio.resume?.();
    master = audio.createGain(); master.gain.value = soundOn ? 1 : 0; master.connect(audio.destination);
    // Fundo grave e contínuo.
    const filter = audio.createBiquadFilter(), drone = audio.createGain();
    filter.type = 'lowpass'; filter.frequency.value = 320;
    drone.gain.setValueAtTime(.0001, audio.currentTime); drone.gain.exponentialRampToValueAtTime(.09, audio.currentTime + 1.5);
    filter.connect(drone).connect(master);
    for (const freq of [55, 55.4, 82.5]) { const osc = audio.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = freq; osc.connect(filter); osc.start(); }
  }
  // A cada etapa: batida grave, nota que sobe e um eco de sonar.
  function stepSound(index) {
    note(62, 0, .5, .25, 'triangle');
    note([220, 262, 294, 330, 392, 440][index], .1, .9, .08, 'triangle');
    note(880, .6, .5, .05);
  }
  function setSound(on) {
    soundOn = on; paintSound();
    if (master) master.gain.value = on ? 1 : 0;
    if (!on && voz) { voz.pause(); voz = null; }
    try { localStorage.setItem('mx-som', on ? 'on' : 'off'); } catch { /* tudo bem */ }
  }

  let step = 0, timer = null, started = false;
  function next() {
    alvo = totalRegs(); const cn = screen.querySelector('.hud-counter strong'); if (cn && alvo) cn.textContent = alvo; contar(Math.round(alvo * (step + 1) / lines.length));
    log.append(el('li', `> ${lines[step]}`));
    stepSound(step);
    step += 1; bar.style.width = `${100 * step / lines.length}%`; percent.textContent = `${Math.round(100 * step / lines.length)}%`;
    if (step < lines.length) { timer = setTimeout(next, pace); return; }
    status.textContent = 'ACESSO LIBERADO'; status.classList.add('ok'); enter.textContent = 'Acessar arquivo →'; enter.disabled = false; enter.focus();
    [440, 554, 659].forEach((freq, i) => note(freq, .9 + i * .08, 1.6, .08, 'triangle'));
  }
  function start() { // o navegador só deixa tocar som depois de um toque
    started = true; enter.disabled = true; enter.textContent = 'Carregando...'; status.textContent = 'CARREGANDO';
    bar.style.transitionDuration = `${fast ? 0 : pace}ms`;
    startMusic(); next();
  }
  // Voz de boas-vindas: o áudio gravado pelo Desenvolvedor (boas-vindas.mp3). Se não carregar, volta para a voz do navegador.
  let voz = null;
  function falaDoNavegador() {
    if (!soundOn || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    const speech = new SpeechSynthesisUtterance('Acesso liberado. Bem-vindo ao arquivo Monstry X.');
    if (window.mxAjustaFala) window.mxAjustaFala(speech); else { speech.lang = 'pt-BR'; speech.pitch = .85; speech.voice = speechSynthesis.getVoices().find(v => /^pt[-_]br/i.test(v.lang)) || null; }
    speechSynthesis.cancel(); speechSynthesis.speak(speech);
  }
  function welcome() {
    if (!soundOn || !vozOn) return;
    try {
      // Voz do Nul no idioma do site (boas-vindas/<idioma>.mp3). Se faltar, o português cai na gravação antiga e os outros ficam em silêncio.
      const idioma = ['pt', 'en', 'es', 'ja', 'fr', 'de', 'it', 'ko', 'zh'].includes(window.MX_LANG) ? window.MX_LANG : 'pt';
      voz = new Audio(`boas-vindas/${idioma}.mp3?v=1`); voz.preload = 'auto';
      let caiu = false;
      const volta = () => {
        if (caiu) return; caiu = true; voz = null;
        if (idioma !== 'pt') return;
        try { voz = new Audio('boas-vindas.mp3?v=1'); voz.addEventListener('error', () => { voz = null; falaDoNavegador(); }, {once: true}); const q = voz.play(); if (q && q.catch) q.catch(() => { voz = null; falaDoNavegador(); }); } catch { falaDoNavegador(); }
      };
      voz.addEventListener('error', volta, {once: true});
      const p = voz.play(); if (p && p.catch) p.catch(volta);
    } catch { falaDoNavegador(); }
  }
  function close() {
    clearTimeout(timer);
    try { sessionStorage.setItem('mx-intro', '1'); } catch { /* tudo bem */ }
    if (audio && master) { // abaixa o som aos poucos e desliga
      const now = audio.currentTime; master.gain.setValueAtTime(master.gain.value, now); master.gain.linearRampToValueAtTime(0, now + 1.2);
      const old = audio; audio = null; master = null; setTimeout(() => old.close(), 1400);
    }
    document.body.classList.remove('modal-open'); screen.remove();
    document.removeEventListener('keydown', onKey);
  }
  const onKey = event => { if (event.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  enter.addEventListener('click', () => { if (!started) { start(); return; } welcome(); close(); });
  skip.addEventListener('click', close);
  sound.addEventListener('click', () => setSound(!soundOn));
  falaBtn.addEventListener('click', () => { vozOn = !vozOn; paintVoz(); try { localStorage.setItem('mx-voz', vozOn ? 'on' : 'off'); } catch { /* tudo bem */ } });
  paintSound(); paintVoz(); enter.focus();
})();
