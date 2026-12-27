// MONSTRY X — escolhe a voz mais natural em português que o aparelho tiver.
(() => {
  const nota = v => {
    const n = `${v.name} ${v.voiceURI || ''}`.toLowerCase();
    let pontos = 0;
    if (/^pt[-_]br/i.test(v.lang)) pontos += 50; else if (/^pt/i.test(v.lang)) pontos += 20; else return -1;
    if (/natural|neural|online|premium|enhanced|wavenet/.test(n)) pontos += 60;
    if (/google/.test(n)) pontos += 30;
    if (/microsoft|francisca|antonio|thalita|apple|luciana|felipe|joana/.test(n)) pontos += 15;
    if (/compact|espeak|festival|robot/.test(n)) pontos -= 40;
    if (!v.localService) pontos += 5; // vozes em nuvem costumam ser melhores
    return pontos;
  };
  window.mxMelhorVoz = () => {
    const lista = window.speechSynthesis?.getVoices?.() || [];
    let melhor = null, mx = -1;
    for (const v of lista) { const n = nota(v); if (n > mx) { mx = n; melhor = v; } }
    return melhor;
  };
  // Tom e velocidade mais normais (o tom grave forçado deixava a voz robótica).
  window.mxAjustaFala = fala => { fala.lang = 'pt-BR'; fala.pitch = 1; fala.rate = .96; const v = window.mxMelhorVoz(); if (v) fala.voice = v; return fala; };
})();
