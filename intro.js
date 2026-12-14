// MONSTRY X — tela de início, no estilo de um arquivo Monarch sendo aberto. Aparece uma vez por visita.
(() => {
  try { if (sessionStorage.getItem('mx-intro')) return; } catch { /* sem armazenamento: mostra */ }
  if (location.hash.includes('access_token') || location.search.includes('code=')) return; // volta do e-mail de confirmação
  const el = (tag, text, className) => { const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node; };
  const screen = el('div', '', 'mx-intro'); screen.setAttribute('role', 'dialog'); screen.setAttribute('aria-modal', 'true'); screen.setAttribute('aria-label', 'Abrindo o arquivo MONSTRY X');
  const box = el('div', '', 'mx-intro-box');
  const radar = el('div', '', 'mx-radar'); radar.setAttribute('aria-hidden', 'true'); radar.append(el('i'), el('b', 'X'), el('em'), el('em'));
  const percent = el('span', '0%', 'mx-intro-percent');
  box.append(el('p', 'MONARCH // SISTEMA MX-01', 'mx-intro-top'), radar);
  const brand = el('p', 'MONSTRY X', 'mx-intro-brand');
  const log = el('ul', '', 'mx-intro-log');
  const track = el('div', '', 'level-track'); const bar = el('div'); track.append(bar);
  const status = el('p', 'ACESSO RESTRITO', 'mx-intro-status');
  const enter = el('button', 'Acessar arquivo →', 'button button-primary'); enter.type = 'button'; enter.disabled = true;
  const skip = el('button', 'Pular', 'mx-intro-skip'); skip.type = 'button';
  box.append(brand, el('p', 'ARQUIVO MONARCH', 'eyebrow'), log, track, percent, status, enter, skip);
  screen.append(box);
  document.body.append(screen); document.body.classList.add('modal-open');

  const lines = ['Iniciando o sistema...', 'Conectando ao arquivo...', 'Verificando credenciais...', 'Carregando registros de Titãs...', 'Calibrando sensores sísmicos...', 'Arquivo pronto.'];
  const fast = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let step = 0, timer = null;
  function next() {
    log.append(el('li', `> ${lines[step]}`));
    step += 1; bar.style.width = `${100 * step / lines.length}%`; percent.textContent = `${Math.round(100 * step / lines.length)}%`;
    if (step < lines.length) { timer = setTimeout(next, fast ? 0 : 450); return; }
    status.textContent = 'ACESSO LIBERADO'; status.classList.add('ok'); enter.disabled = false; enter.focus();
  }
  function close() {
    clearTimeout(timer);
    try { sessionStorage.setItem('mx-intro', '1'); } catch { /* tudo bem */ }
    document.body.classList.remove('modal-open'); screen.remove();
    document.removeEventListener('keydown', onKey);
  }
  const onKey = event => { if (event.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  enter.addEventListener('click', close); skip.addEventListener('click', close);
  next();
})();
