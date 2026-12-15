// MONSTRY X — ocultar kaijus (só Desenvolvedor e ADMs). Nada é apagado: a equipe pode reexibir.
(() => {
  const url = window.MONSTRY_SUPABASE_URL, key = window.MONSTRY_SUPABASE_ANON_KEY;
  const el = (tag, text, className) => { const n = document.createElement(tag); if (text) n.textContent = text; if (className) n.className = className; return n; };
  let client = null, profile = null, ocultos = new Set(), aberto = null;
  const equipe = () => ['ADM', 'Desenvolvedor'].includes(profile?.role);
  window.mxOcultos = ocultos;
  window.mxEhEquipe = equipe;

  async function carrega() {
    if (!url || !key || String(url).includes('COLE_AQUI')) return;
    try {
      const r = await fetch(`${url}/rest/v1/mx_hidden?select=creature_id`, {headers: {apikey: key}});
      if (!r.ok) return; // atualizacao41_v2.sql ainda não foi executado
      ocultos.clear(); for (const row of await r.json()) ocultos.add(row.creature_id);
      renderCatalog(); desenha();
    } catch { /* sem conexão */ }
  }
  function marca() { // a equipe vê os ocultos com uma etiqueta
    document.querySelectorAll('#catalogGrid [data-creature]').forEach(b => {
      const card = b.closest('.creature-card'); if (!card) return;
      const oculto = ocultos.has(b.dataset.creature);
      card.classList.toggle('mx-oculto', oculto);
      let tag = card.querySelector('.mx-oculto-tag');
      if (oculto && !tag) { tag = el('span', 'OCULTO', 'mx-oculto-tag'); card.append(tag); }
      if (!oculto && tag) tag.remove();
    });
  }
  function desenha() {
    document.getElementById('mxOcultar')?.remove();
    if (!equipe() || !aberto || aberto.startsWith('COM-')) return; // os kaijus da comunidade já têm Editar e Excluir de verdade
    const oculto = ocultos.has(aberto);
    const box = el('section', '', 'detail-section'); box.id = 'mxOcultar';
    box.append(el('h3', 'Administração'));
    const b = el('button', oculto ? 'Restaurar este kaiju' : 'Excluir este kaiju', 'chip'); b.type = 'button';
    const msg = el('p', oculto ? 'Este kaiju foi excluído do catálogo para as pessoas. Só a equipe vê, e pode restaurar.' : 'Excluir tira o kaiju do catálogo para todo mundo. A ficha original fica guardada, então a equipe consegue restaurar depois.', 'auth-message');
    b.addEventListener('click', async () => {
      if (!confirm(oculto ? 'Restaurar este kaiju no catálogo?' : 'Excluir este kaiju do catálogo? A ficha fica guardada e a equipe pode restaurar depois.')) return;
      b.disabled = true;
      const {error} = await client.rpc('mx_set_hidden', {p_creature: aberto, p_hidden: !oculto});
      if (error) { msg.textContent = 'Não deu certo. Rode o atualizacao41_v2.sql no Supabase.'; b.disabled = false; return; }
      await carrega();
    });
    box.append(b, msg);
    document.getElementById('detailExtra')?.append(box);
  }
  document.addEventListener('mx:profile', event => { ({client} = event.detail); profile = event.detail.profile; renderCatalog(); desenha(); });
  document.getElementById('catalogGrid')?.addEventListener('click', event => {
    const b = event.target.closest('[data-creature]'); if (b) { aberto = b.dataset.creature; setTimeout(desenha, 80); }
  });
  const grade = document.getElementById('catalogGrid');
  if (grade) new MutationObserver(marca).observe(grade, {childList: true});
  carrega();
})();
