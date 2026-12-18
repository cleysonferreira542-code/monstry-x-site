// MONSTRY X — ouvir a ficha: voz de IA (do aparelho) ou dublagem gravada pela comunidade.
(() => {
  const voz = window.speechSynthesis && window.SpeechSynthesisUtterance ? window.speechSynthesis : null;
  // No aplicativo do Android a voz do navegador costuma ficar muda: lá usamos a voz do próprio Android (plugin nativo).
  const nativa = () => (window.Capacitor?.isNativePlatform?.() ? window.Capacitor?.Plugins?.TextToSpeech : null) || null;
  let atual = 0, botao = null, player = null;
  // Aviso de "sem voz" nos 9 idiomas (aparece bem visível, para a pessoa saber por que não saiu som).
  const SEM_VOZ = {
    "pt": "Seu aparelho não tem voz instalada para este idioma, por isso a ficha não pode ser lida em voz alta. Instale uma voz nas configurações de fala do sistema ou troque o idioma do site.",
    "en": "Your device has no voice installed for this language, so the profile can't be read aloud. Install a voice in your system's speech settings or switch the site language.",
    "es": "Tu dispositivo no tiene una voz instalada para este idioma, así que la ficha no se puede leer en voz alta. Instala una voz en los ajustes de voz del sistema o cambia el idioma del sitio.",
    "ja": "お使いの端末にこの言語の音声がインストールされていないため、資料を読み上げられません。システムの音声設定で音声をインストールするか、サイトの言語を変更してください。",
    "fr": "Votre appareil n'a pas de voix installée pour cette langue, la fiche ne peut donc pas être lue à voix haute. Installez une voix dans les paramètres vocaux du système ou changez la langue du site.",
    "de": "Auf deinem Gerät ist keine Stimme für diese Sprache installiert, deshalb kann der Steckbrief nicht vorgelesen werden. Installiere eine Stimme in den Spracheinstellungen des Systems oder wechsle die Sprache der Website.",
    "it": "Il tuo dispositivo non ha una voce installata per questa lingua, quindi la scheda non può essere letta ad alta voce. Installa una voce nelle impostazioni vocali del sistema o cambia la lingua del sito.",
    "ko": "기기에 이 언어의 음성이 설치되어 있지 않아 정보를 소리 내어 읽을 수 없습니다. 시스템 음성 설정에서 음성을 설치하거나 사이트 언어를 바꿔 주세요.",
    "zh": "你的设备没有安装该语言的语音，因此无法朗读资料。请在系统的语音设置中安装语音，或切换网站语言。"
  };
  const mostraSemVoz = () => { const a = document.getElementById('voiceMessage'); if (!a) return; a.textContent = SEM_VOZ[window.MX_LANG] || SEM_VOZ.pt; a.classList.add('aviso-voz', 'no-i18n'); };
  const portuguesa = () => { const list = voz.getVoices().filter(v => /^pt([-_]|$)/i.test(v.lang)); return list.find(v => /br/i.test(v.lang)) || list[0] || null; };
  function calar() {
    atual += 1; voz?.cancel();
    try { nativa()?.stop?.(); window.mxSilenciar?.(0); } catch { /* ignora */ }
    if (player) { player.pause(); player = null; }
    if (botao) { botao.textContent = '▶ Ouvir ficha'; botao.classList.remove('falando'); }
  }
  // Fala frase por frase: alguns navegadores cortam textos compridos.
  function falarNativo(T, texto, fim) {
    calar();
    const vez = atual, idioma = window.MX_LANG && window.MX_LANG !== 'pt' ? window.MX_LANG : null;
    const codigos = { en: 'en-US', es: 'es-ES', ja: 'ja-JP', fr: 'fr-FR', de: 'de-DE', it: 'it-IT', ko: 'ko-KR', zh: 'zh-CN' };
    const lang = idioma ? codigos[idioma] : 'pt-BR';
    // pedaços de até ~300 letras, sempre terminando em frase, para a voz não engasgar
    const pedacos = []; let corrente = '';
    for (const f of (texto.match(/[^.!?]+[.!?]*/g) || []).map(x => x.trim()).filter(Boolean)) {
      if ((corrente + ' ' + f).length > 300 && corrente) { pedacos.push(corrente); corrente = f; } else corrente = corrente ? `${corrente} ${f}` : f;
    }
    if (corrente) pedacos.push(corrente);
    window.mxSilenciar?.(Math.ceil(texto.length / 11) + 5); // a música do site espera a fala terminar
    (async () => {
      try {
        for (const parte of pedacos) { if (vez !== atual) return; await T.speak({ text: parte, lang, rate: 1, pitch: 1, volume: 1, queueStrategy: 0 }); }
        if (vez === atual) { window.mxSilenciar?.(0); fim?.(); }
      } catch {
        if (vez !== atual) return;
        window.mxSilenciar?.(0); fim?.();
        mostraSemVoz();
      }
    })();
    return true;
  }
  function falar(texto, fim) {
    const T = nativa();
    if (T) return falarNativo(T, texto, fim);
    if (!voz) return false;
    calar();
    const vez = atual, frases = (texto.match(/[^.!?]+[.!?]*/g) || []).map(f => f.trim()).filter(Boolean);
    const escolhida = portuguesa();
    const idioma = window.MX_LANG && window.MX_LANG !== 'pt' ? window.MX_LANG : null;
    const codigos = { en: 'en-US', es: 'es-ES', ja: 'ja-JP', fr: 'fr-FR', de: 'de-DE', it: 'it-IT', ko: 'ko-KR', zh: 'zh-CN' };
    const norm = v => v.lang.toLowerCase().replace('_', '-');
    const vozIdioma = idioma ? (voz.getVoices().filter(v => norm(v).startsWith(idioma)).sort((a, b) => (norm(b) === codigos[idioma].toLowerCase()) - (norm(a) === codigos[idioma].toLowerCase()))[0] || null) : null;
    const avisoVoz = document.getElementById('voiceMessage');
    if (avisoVoz) { avisoVoz.textContent = ''; avisoVoz.classList.remove('aviso-voz'); }
    if (idioma && !vozIdioma && voz.getVoices().length) {
      // Sem voz desse idioma o aparelho lê com a voz errada e sai embolado: avisa em vez de falar.
      mostraSemVoz();
      fim?.(); return true;
    }
    frases.forEach((frase, i) => {
      const fala = new SpeechSynthesisUtterance(frase);
      if (idioma) { fala.lang = codigos[idioma]; if (vozIdioma) fala.voice = vozIdioma; fala.rate = 1; fala.pitch = 1; }
      else if (window.mxAjustaFala) window.mxAjustaFala(fala); else { fala.lang = 'pt-BR'; if (escolhida) fala.voice = escolhida; fala.rate = 1; fala.pitch = .85; }
      if (i === frases.length - 1) fala.onend = () => { if (vez === atual) fim?.(); };
      voz.speak(fala);
    });
    return true;
  }
  window.addEventListener('pagehide', () => voz?.cancel());

  function textoDaFicha() {
    const ponto = t => { const s = t.replace(/\s+/g, ' ').trim(); return !s ? '' : /[.!?]$/.test(s) ? s : `${s}.`; };
    const partes = [document.getElementById('detailName').textContent, document.getElementById('detailDescription').textContent];
    document.querySelectorAll('#detailFacts span').forEach(span => partes.push([...span.childNodes].map(n => n.textContent).filter(Boolean).join(': ').replace(/(\d) m$/, '$1 metros')));
    document.querySelectorAll('#detailExtra .detail-section').forEach(section => {
      if (section.matches('.image-credit, .habitat-art') || /Notas de pesquisa|Galeria|Comparação/i.test(section.querySelector('h3')?.textContent || '')) return;
      const corpo = [...section.querySelectorAll('p, li')].map(n => ponto(n.textContent)).join(' ');
      if (corpo) partes.push(section.querySelector('h3')?.textContent || '', corpo);
    });
    return partes.map(ponto).filter(Boolean).join(' ');
  }

  const origin = document.getElementById('detailOrigin');
  const modal = document.getElementById('detailModal');
  if (!origin || !modal) return;
  const el = (tag, text, className) => { const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node; };
  const button = (text, className, action) => { const node = el('button', text, className || 'chip'); node.type = 'button'; node.addEventListener('click', () => action(node)); return node; };
  const staff = () => ['ADM', 'Desenvolvedor'].includes(profile?.role);
  let client = null, user = null, profile = null, ficha = '', dubs = [], recording = null, pedido = 0;

  const box = el('div', '', 'ui-voice');
  const label = el('label', 'Voz', 'ui-voice-label');
  const select = el('select'); select.id = 'voiceSelect'; label.append(select);
  botao = el('button', '▶ Ouvir ficha', 'chip ui-narrate'); botao.type = 'button';
  const dubButton = button('🎙 Dublar esta ficha', 'chip', () => { panel.hidden = !panel.hidden; if (!panel.hidden) drawPanel(); else stopRecording(false); });
  dubButton.id = 'dubButton';
  const aviso = el('p', '', 'ui-narrate-note'); aviso.setAttribute('role', 'status'); aviso.id = 'voiceMessage';
  const panel = el('div', '', 'dub-panel'); panel.id = 'dubPanel'; panel.hidden = true;
  const manage = el('ul', '', 'dub-list'); manage.id = 'dubList';
  const quem = button('👤 Ver perfil de quem dublou', 'link-button pub-author', () => { const dub = dubs.find(d => String(d.id) === select.value); if (dub) window.mxAbrirPerfil?.({name: dub.autor}); });
  quem.id = 'dubAuthor'; quem.hidden = true;
  const flag = button('🚩 Denunciar dublagem', 'link-button pub-author', () => { if (select.value !== 'ia') window.mxDenunciar?.('dublagem', select.value, select.selectedOptions[0].textContent); });
  flag.id = 'dubFlag'; flag.hidden = true;
  box.append(label, botao, dubButton, quem, flag);
  origin.after(box, aviso, panel, manage);
  const say = text => { aviso.textContent = text; aviso.classList.remove('aviso-voz'); };

  async function call(name, args) {
    if (!client) return {ok: false};
    const {data, error} = await client.rpc(name, args);
    if (!error) return {ok: true, data};
    say(error.message?.startsWith('MX: ') ? error.message.slice(4) : 'Não foi possível. Confira se o comando do banco foi rodado.');
    return {ok: false, missing: error.code === 'PGRST202'};
  }
  async function signed(path) {
    const {data} = await client.storage.from('dublagens').createSignedUrl(path, 3600);
    return data?.signedUrl || '';
  }

  async function tocar(path) {
    calar();
    const vez = atual, url = await signed(path);
    if (vez !== atual) return;
    if (!url) { say('Não consegui abrir essa dublagem.'); return; }
    player = new Audio(url);
    player.onended = () => { if (vez === atual) calar(); };
    botao.textContent = '■ Parar'; botao.classList.add('falando');
    player.play().catch(() => { calar(); say('O navegador não deixou tocar. Toque em Ouvir de novo.'); });
  }
  botao.addEventListener('click', () => {
    if (botao.classList.contains('falando')) { calar(); return; }
    say('');
    const dub = dubs.find(d => String(d.id) === select.value);
    if (dub) { tocar(dub.path); return; }
    if (!voz && !nativa()) { say('Esse navegador não tem voz de IA para narrar.'); return; }
    falar(textoDaFicha(), calar);
    if (aviso.classList.contains('aviso-voz')) return; // sem voz nesse idioma: o botão volta a "Ouvir ficha" e fica o aviso
    botao.textContent = '■ Parar'; botao.classList.add('falando');
  });
  select.addEventListener('change', () => { calar(); say(''); quem.hidden = flag.hidden = select.value === 'ia'; });

  function paintOptions() {
    const chosen = select.value;
    const ready = dubs.filter(d => d.status === 'aprovada');
    select.replaceChildren(new Option('Voz de IA (do aparelho)', 'ia'), ...ready.map(d => new Option(`Dublagem de ${d.autor}`, d.id)));
    if (ready.some(d => String(d.id) === chosen)) select.value = chosen;
    box.classList.toggle('tem-dublagem', ready.length > 0);
    quem.hidden = flag.hidden = select.value === 'ia';
  }
  // Envios que ainda não são públicos (os seus) e, para a equipe, os de todos.
  function paintManage() {
    manage.replaceChildren(...dubs.filter(d => d.minha || staff()).map(d => {
      const item = el('li');
      item.append(el('span', `${d.minha ? 'Sua dublagem' : `Dublagem de ${d.autor}`}: ${d.status}`));
      item.append(button('Ouvir', 'link-button', () => tocar(d.path)));
      if (staff() && d.status !== 'aprovada') item.append(button('Aprovar', 'link-button', () => review(d.id, true)));
      if (staff() && d.status === 'pendente') item.append(button('Recusar', 'link-button', () => review(d.id, false)));
      item.append(button('Apagar', 'link-button', async () => {
        if (!confirm('Apagar esta dublagem?')) return;
        const result = await call('mx_dub_remove', {p_id: d.id});
        if (result.ok) { calar(); await client.storage.from('dublagens').remove([result.data]); load(); drawPending(); }
      }));
      return item;
    }));
  }
  async function review(id, approve) {
    if ((await call('mx_dub_review', {p_id: id, p_approve: approve})).ok) { say(approve ? 'Dublagem aprovada.' : 'Dublagem recusada.'); load(); drawPending(); }
  }
  async function load() {
    const current = ++pedido, id = ficha;
    const result = id ? await call('mx_dub_list', {p_creature: id}) : {ok: false};
    if (current !== pedido) return;
    dubs = result.ok ? result.data : [];
    paintOptions(); paintManage();
    if (result.missing) say('');
  }

  // ---------- Gravar ou enviar uma dublagem ----------
  const EXT = {'audio/webm': 'webm', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/ogg': 'ogg', 'audio/mpeg': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav'};
  async function send(blob, node) {
    let type = blob.type.split(';')[0];
    if (type === 'audio/x-m4a') type = 'audio/mp4';
    if (type === 'audio/x-wav') type = 'audio/wav';
    if (!EXT[type]) { say('Esse formato de áudio não é aceito.'); return; }
    if (blob.size > 10 * 1024 * 1024) { say('O áudio passa de 10 MB.'); return; }
    const id = ficha, path = `${user.id}/${crypto.randomUUID()}.${EXT[type]}`;
    if (node) node.disabled = true;
    say('Enviando...');
    const {error} = await client.storage.from('dublagens').upload(path, blob, {contentType: type, upsert: false});
    if (error) { say(/bucket not found/i.test(error.message || '') ? 'Falta rodar o comando das dublagens no banco.' : 'Não consegui enviar o áudio.'); if (node) node.disabled = false; return; }
    const result = await call('mx_dub_add', {p_creature: id, p_path: path});
    if (!result.ok) { await client.storage.from('dublagens').remove([path]); if (node) node.disabled = false; return; }
    say(result.data === 'aprovada' ? 'Dublagem publicada!' : 'Enviada! Ela aparece para todos depois que a equipe aprovar.');
    panel.hidden = true; load(); drawPending();
  }
  function stopRecording(keep) {
    if (!recording) return;
    recording.keep = keep; clearInterval(recording.clock);
    if (recording.recorder.state !== 'inactive') recording.recorder.stop();
  }
  async function record(area) {
    if (recording) return;
    calar();
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { say('Esse navegador não grava áudio. Use "Enviar arquivo".'); return; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({audio: true}); } catch { say('Preciso da permissão do microfone.'); return; }
    if (recording || !area.isConnected) { stream.getTracks().forEach(t => t.stop()); return; }
    const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported(t));
    const recorder = new MediaRecorder(stream, type ? {mimeType: type, audioBitsPerSecond: 48000} : undefined);
    const parts = [], data = {recorder, keep: false, clock: null};
    const time = el('span', 'Gravando 0s', 'rec-time');
    area.replaceChildren(time, button('Cancelar', 'chip', () => stopRecording(false)), button('Terminar', 'button button-primary', () => stopRecording(true)));
    recorder.ondataavailable = event => { if (event.data.size) parts.push(event.data); };
    recorder.onstop = () => {
      stream.getTracks().forEach(t => t.stop()); recording = null; area.replaceChildren();
      if (!data.keep || !parts.length || !area.isConnected) return;
      const blob = new Blob(parts, {type: recorder.mimeType || type || 'audio/webm'});
      const preview = el('audio'); preview.controls = true; preview.src = URL.createObjectURL(blob);
      area.append(preview, button('Descartar', 'chip', () => area.replaceChildren()), button('Enviar dublagem', 'button button-primary', node => send(blob, node)));
    };
    let seconds = 0;
    data.clock = setInterval(() => { seconds += 1; time.textContent = `Gravando ${seconds}s (máximo 180)`; if (seconds >= 180 || !area.isConnected) stopRecording(area.isConnected); }, 1000);
    recording = data; recorder.start();
  }
  function drawPanel() {
    stopRecording(false); panel.replaceChildren();
    if (!user) { panel.append(el('p', 'Entre na sua conta para enviar uma dublagem.', 'ui-narrate-note')); return; }
    const script = el('details'); script.append(el('summary', 'Ver o texto para ler'), el('p', textoDaFicha(), 'dub-script'));
    const area = el('div', '', 'dub-area');
    const file = el('input'); file.type = 'file'; file.accept = 'audio/*'; file.hidden = true; file.id = 'dubFile';
    file.addEventListener('change', () => { const chosen = file.files[0]; file.value = ''; if (chosen) send(chosen); });
    const actions = el('div', '', 'dub-actions');
    actions.append(button('● Gravar', 'chip selected', () => record(area)), button('Enviar arquivo de áudio', 'chip', () => file.click()));
    panel.append(el('p', 'Grave com a sua própria voz. Não envie áudio de filme ou música de outra pessoa.', 'ui-narrate-note'), script, actions, area, file);
  }

  // ---------- Fila de aprovação da equipe (na área de usuários) ----------
  let queue = null;
  async function drawPending() {
    queue?.remove(); queue = null;
    if (!client || !staff()) return;
    const result = await client.rpc('mx_dub_pending');
    if (result.error || !staff()) return;
    queue?.remove();
    queue = el('section', '', 'team-card'); queue.id = 'dubReview';
    const list = el('ul', '', 'contrib-list');
    for (const d of result.data) {
      const item = el('li', '', 'contrib');
      const name = (typeof creatures === 'object' ? Object.values(creatures).flat().find(c => c.id === d.creature_id)?.name : '') || d.creature_id;
      const audio = el('audio'); audio.controls = true; audio.preload = 'none';
      signed(d.path).then(url => { if (url) audio.src = url; });
      item.append(el('strong', `${name} — voz de ${d.autor}`), audio);
      for (const [text, approve] of [['Aprovar', true], ['Recusar', false]]) item.append(button(text, 'chip', () => review(d.id, approve)));
      list.append(item);
    }
    if (!result.data.length) list.append(el('li', 'Nenhuma dublagem esperando aprovação.'));
    queue.append(el('h3', 'Dublagens para aprovar'), button('Atualizar lista', 'chip', () => drawPending()), list);
    const after = document.getElementById('reviewCard');
    after?.after(queue);
  }

  function reset() { stopRecording(false); calar(); say(''); panel.hidden = true; panel.replaceChildren(); dubs = []; paintOptions(); manage.replaceChildren(); }
  new MutationObserver(() => {
    if (modal.hidden) { pedido += 1; reset(); ficha = ''; }
  }).observe(modal, {attributes: true, attributeFilter: ['hidden']});
  new MutationObserver(() => {
    reset();
    ficha = document.getElementById('detailRecord').textContent.match(/REGISTRO\s+(\S+)/)?.[1] || '';
    load();
  }).observe(document.getElementById('detailName'), {childList: true});
  document.addEventListener('mx:profile', event => {
    ({client, user, profile} = event.detail);
    stopRecording(false); panel.hidden = true; drawPending();
    if (ficha) load();
  });
  paintOptions();
})();
