// MONSTRY X — aba Absolutos: só Desenvolvedor e ADMs veem; lá embaixo fica o botão para adicionar um novo kaiju Absoluto na posição escolhida.
(() => {
  const $ = id => document.getElementById(id);
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  const aba = document.querySelector('[data-catalog="absolutos"]');
  if (!aba) return;
  let client = null, user = null, profile = null;
  const equipe = () => !!user && ['ADM', 'Desenvolvedor'].includes(profile?.role);

  function ajusta() {
    aba.hidden = !equipe();
    if (!equipe() && aba.classList.contains('selected')) document.querySelector('[data-catalog="official"]')?.click();
    botao();
  }

  // ---------- Botão no fim da aba ----------
  function botao() {
    $('mxAbsolutoAdd')?.remove();
    if (!equipe() || typeof currentCatalog === 'undefined' || currentCatalog !== 'absolutos') return;
    const caixa = el('div', '', 'mx-abs-add'); caixa.id = 'mxAbsolutoAdd';
    const b = el('button', '+ Adicionar novo kaiju Absoluto', 'button button-primary'); b.type = 'button';
    b.addEventListener('click', abre);
    caixa.append(b);
    const grade = $('catalogGrid'); (grade || $('catalogNotice'))?.after(caixa);
  }

  // ---------- Janela do formulário ----------
  function abre() {
    $('mxAbsolutoModal')?.remove();
    const fundo = el('div', '', 'mx-abs-fundo'); fundo.id = 'mxAbsolutoModal';
    const tela = el('form', '', 'mx-abs-tela'); tela.setAttribute('role', 'dialog'); tela.setAttribute('aria-modal', 'true');
    const lista = creatures.absolutos || [];
    const nome = el('input'); nome.required = true; nome.minLength = 3; nome.maxLength = 80; nome.setAttribute('aria-label', 'Nome');
    const texto = el('textarea'); texto.required = true; texto.rows = 6; texto.maxLength = 50000; texto.setAttribute('aria-label', 'Descrição');
    const campos = window.mxKaijuFields ? window.mxKaijuFields({}, {}) : null;
    if (campos) campos.box.querySelector('[name="destino"]')?.closest('label')?.remove(); // aqui o destino já é Absolutos
    const foto = el('input'); foto.type = 'file'; foto.accept = 'image/png,image/jpeg,image/webp'; foto.setAttribute('aria-label', 'Foto');
    const posicao = el('input'); posicao.type = 'number'; posicao.min = 1; posicao.max = lista.length + 1; posicao.value = lista.length + 1; posicao.setAttribute('aria-label', 'Posição');
    const msg = el('p', '', 'auth-message'); msg.setAttribute('role', 'status');
    const salvar = el('button', 'Salvar kaiju Absoluto', 'button button-primary'); salvar.type = 'submit';
    const cancelar = el('button', 'Cancelar', 'chip'); cancelar.type = 'button'; cancelar.addEventListener('click', () => fundo.remove());
    const rotulo = (t, campo, dica) => { const l = el('label', t); l.append(campo); if (dica) l.append(el('small', dica, 'mx-note')); return l; };
    tela.append(el('h3', 'Novo kaiju Absoluto'), rotulo('Nome', nome), rotulo('Descrição', texto));
    if (campos) tela.append(campos.box);
    tela.append(rotulo('Foto (opcional)', foto), rotulo('Posição na aba (1 = primeira)', posicao, 'Use 1 para ele aparecer antes de todos, por exemplo antes do Godzilla Absoluto.'), msg, el('div', '', 'mx-abs-botoes'));
    tela.lastChild.append(salvar, cancelar);
    fundo.append(tela); document.body.append(fundo); nome.focus();

    tela.addEventListener('submit', async event => {
      event.preventDefault(); salvar.disabled = true; msg.className = 'auth-message'; msg.textContent = 'Salvando...';
      let upload = null;
      try {
        if (foto.files[0]) upload = await window.mxUpload(client, user.id, foto.files[0], 'envio');
        const args = {p_kind: 'Novo kaiju', p_title: nome.value, p_content: texto.value, p_link: '', p_details: campos ? campos.read() : {}};
        if (upload) args.p_image = upload.url;
        let r = await client.rpc('submit_contribution', args); if (r.error) throw r.error;
        const novo = await client.from('mx_contributions').select('id').eq('user_id', user.id).eq('kind', 'Novo kaiju').order('id', {ascending: false}).limit(1);
        const id = novo.data?.[0]?.id; if (!id) throw new Error('MX: não achei o kaiju que acabou de ser salvo.');
        r = await client.rpc('move_kaiju', {p_id: id, p_destino: 'absoluto'}); if (r.error) throw r.error;
        if (campos) { try { await window.mxSalvarTraducoes?.(client, id, campos.readTr()); } catch { /* traduções são opcionais */ } }
        const pos = Math.min(lista.length + 1, Math.max(1, parseInt(posicao.value, 10) || lista.length + 1));
        const ids = lista.map(c => c.id).filter(c => c !== `COM-${id}`); ids.splice(pos - 1, 0, `COM-${id}`);
        const o = await client.rpc('mx_salvar_ordem', {p_tab: 'absolutos', p_ids: ids});
        if (o.error) msg.textContent = 'Kaiju salvo, mas a posição não foi guardada.';
        await window.mxLoadCommunity?.(); await window.mxRecarregaOrdem?.();
        fundo.remove(); botao();
      } catch (erro) {
        if (upload) { try { await upload.remove(); } catch { /* ignora */ } }
        salvar.disabled = false; msg.className = 'auth-message error';
        msg.textContent = String(erro?.message || '').startsWith('MX: ') ? erro.message.slice(4) : 'Não deu certo. Confira se os SQL da comunidade foram rodados.';
      }
    });
  }

  document.addEventListener('mx:profile', event => { ({client, user, profile} = event.detail); ajusta(); });
  new MutationObserver(botao).observe($('catalogContext') || document.body, {childList: true, characterData: true, subtree: true});
  document.querySelectorAll('[data-catalog]').forEach(b => b.addEventListener('click', () => setTimeout(botao, 0)));
  ajusta();
})();
