// MONSTRY X — narração das fichas em português (voz do próprio aparelho).
(() => {
  // ---------- Narração ----------
  const voz = window.speechSynthesis && window.SpeechSynthesisUtterance ? window.speechSynthesis : null;
  let atual = 0, botao = null;
  const portuguesa = () => { const list = voz.getVoices().filter(v => /^pt([-_]|$)/i.test(v.lang)); return list.find(v => /br/i.test(v.lang)) || list[0] || null; };
  function calar() {
    atual += 1; voz?.cancel();
    if (botao) { botao.textContent = '▶ Ouvir ficha'; botao.classList.remove('falando'); }
  }
  // Fala frase por frase: alguns navegadores cortam textos compridos.
  function falar(texto, fim) {
    if (!voz) return false;
    calar();
    const vez = atual, frases = (texto.match(/[^.!?]+[.!?]*/g) || []).map(f => f.trim()).filter(Boolean);
    const escolhida = portuguesa();
    frases.forEach((frase, i) => {
      const fala = new SpeechSynthesisUtterance(frase);
      fala.lang = 'pt-BR'; if (escolhida) fala.voice = escolhida;
      fala.rate = 1; fala.pitch = .85;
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
  if (origin && modal) {
    botao = document.createElement('button'); botao.type = 'button'; botao.className = 'chip ui-narrate'; botao.textContent = '▶ Ouvir ficha';
    const aviso = document.createElement('p'); aviso.className = 'ui-narrate-note'; aviso.setAttribute('role', 'status'); aviso.hidden = true;
    botao.addEventListener('click', () => {
      if (botao.classList.contains('falando')) { calar(); return; }
      if (!voz) { aviso.textContent = 'Esse navegador não tem voz para narrar.'; aviso.hidden = false; return; }
      falar(textoDaFicha(), calar);
      botao.textContent = '■ Parar narração'; botao.classList.add('falando');
    });
    origin.after(botao, aviso);
    new MutationObserver(() => { if (modal.hidden) calar(); }).observe(modal, {attributes: true, attributeFilter: ['hidden']});
    new MutationObserver(() => { aviso.hidden = true; calar(); }).observe(document.getElementById('detailName'), {childList: true});
  }
})();
