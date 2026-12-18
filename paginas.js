// MONSTRY X — cada botão do menu abre uma página só com as coisas daquela área.
(() => {
  const sections = [...document.querySelectorAll('main > section')];
  if (!sections.length) return;
  const PAGINAS = ['inicio', 'catalogo', 'mods-site', 'aplicativos', 'divulgacao', 'musica', 'usuarios', 'social', 'regras', 'denuncia'];
  const pageOf = node => node?.closest('main > section')?.dataset.pagina;
  for (const section of sections) section.dataset.pagina = section.dataset.pagina || section.id;
  let atual = '';

  // null = o endereço tem outra coisa (link do e-mail, por exemplo).
  const resolve = hash => { const id = hash.slice(1); return !id ? 'inicio' : PAGINAS.includes(id) ? id : pageOf(document.getElementById(id)) || null; };

  function show(page) {
    const mudou = page !== atual;
    atual = page;
    for (const section of sections) section.classList.toggle('mx-ativa', section.dataset.pagina === page);
    document.querySelectorAll('.nav-link').forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${page}`));
    document.body.dataset.pagina = page;
    document.dispatchEvent(new CustomEvent('mx:pagina', {detail: {page}}));
    if (!mudou) return;
    // O chat não consegue rolar até o fim enquanto está escondido.
    if (page === 'social') document.querySelectorAll('#chatMessages').forEach(list => { list.scrollTop = list.scrollHeight; });
  }
  const top = () => window.scrollTo({top: 0, behavior: 'instant'});
  function go(page) {
    if (page !== atual) history.pushState(null, '', page === 'inicio' ? location.pathname + location.search : `#${page}`);
    show(page);
  }
  // Para botões que levam a pessoa a outra área (painel de punição, pedir ajuda...).
  window.mxIr = node => { const page = pageOf(node); if (page) go(page); };

  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href^="#"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const page = resolve(link.getAttribute('href'));
    if (!page) return;
    event.preventDefault(); go(page); top(); requestAnimationFrame(() => requestAnimationFrame(top));
  });
  const sync = () => { show(resolve(location.hash) || 'inicio'); top(); };
  window.addEventListener('popstate', sync);
  window.addEventListener('hashchange', sync);
  document.body.classList.add('mx-paginas');
  // Nos aplicativos, abrir sempre começa no Início (o retorno do e-mail de confirmação continua funcionando).
  if (/MONSTRYXApp/.test(navigator.userAgent) && location.hash && !/access_token|error_code|type=recovery/.test(location.hash) && !location.search.includes('code=')) { try { history.replaceState(null, '', location.pathname + location.search); } catch { /* ignora */ } }
  show(resolve(location.hash) || 'inicio');
})();
