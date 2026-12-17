// MONSTRY X — quando o site recebe uma versão nova, a página aberta (navegador, aplicativo do PC ou do celular) recarrega sozinha.
// Confere o index.html a cada minuto e quando a pessoa volta para a janela. Não recarrega se ela estiver gravando, escrevendo ou ouvindo uma ficha.
(() => {
  if (!/^https?:$/.test(location.protocol)) return;
  const assinatura = html => {
    const marcas = [];
    const re = /(?:src|href)="([^"]+\?v=\d+)"/g; let m;
    while ((m = re.exec(html))) marcas.push(m[1]);
    return marcas.sort().join('|');
  };
  // Arquivos com número de versão que a página abriu (ignora os que o próprio site coloca depois, como os idiomas).
  const inicial = new Set([...document.querySelectorAll('script[src*="?v="], link[href*="?v="]')].map(n => n.getAttribute('src') || n.getAttribute('href')).filter(v => /\?v=\d+$/.test(v)));
  if (!inicial.size) return;
  let verificando = false, ultima = 0, esperando = false;

  const ocupado = () => {
    if (document.querySelector('.rec-bar:not([hidden])')) return true;                              // gravando áudio
    if (window.speechSynthesis?.speaking) return true;                                                // ouvindo uma ficha
    for (const campo of document.querySelectorAll('textarea, input:not([type]), input[type="text"], input[type="url"], input[type="email"]')) {
      if (!campo.value || campo.type === 'password' || !campo.offsetParent) continue;
      if (campo.closest('.search-box, .social-tools, #accountCard')) continue;                        // buscas não contam
      return true;                                                                                    // texto digitado e ainda não enviado
    }
    return false;
  };

  const faixa = () => {
    if (document.getElementById('mxRecarrega')) return;
    const f = document.createElement('div'); f.id = 'mxRecarrega'; f.setAttribute('role', 'status');
    f.textContent = 'Atualizando o MONSTRY X…'; document.body.append(f);
  };

  const recarrega = () => {
    if (ocupado()) { if (!esperando) { esperando = true; setTimeout(() => { esperando = false; recarrega(); }, 15000); } return; }
    faixa(); setTimeout(() => location.reload(), 1800);
  };

  async function confere() {
    if (verificando || document.hidden || Date.now() - ultima < 20000) return;
    verificando = true; ultima = Date.now();
    try {
      const r = await fetch(`${location.pathname}?mx=${Date.now()}`, {cache: 'no-store', credentials: 'omit'});
      if (!r.ok) return;
      const nova = assinatura(await r.text());
      if (!nova || !nova.split('|').some(v => !inicial.has(v))) return; // nada de versão nova
      // Evita laço: se já tentou recarregar para esta mesma versão há pouco e a página continuou antiga, espera.
      let tentou = null; try { tentou = JSON.parse(sessionStorage.getItem('mx-recarga') || 'null'); } catch { /* ignora */ }
      if (tentou && tentou.v === nova && Date.now() - tentou.t < 5 * 60000) return;
      try { sessionStorage.setItem('mx-recarga', JSON.stringify({v: nova, t: Date.now()})); } catch { /* ignora */ }
      recarrega();
    } catch { /* sem internet: tenta depois */ }
    finally { verificando = false; }
  }
  setInterval(confere, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) confere(); });
  addEventListener('focus', confere);
  setTimeout(confere, 30000);
})();
