// MONSTRY X — rugidos: a equipe envia o áudio de cada monstro e todo mundo ouve.
(() => {
  const TIPOS = {mp3: 'audio/mpeg', m4a: 'audio/mp4', mp4: 'audio/mp4', ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/ogg', wav: 'audio/wav', webm: 'audio/webm', aac: 'audio/aac'};
  const EXTENSAO = {'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/webm': 'webm', 'audio/aac': 'aac'};
  const MAXIMO = 3 * 1024 * 1024;
  let client = null, staff = false, tocando = null, ocupado = false;
  let rugidos = new Map();
  const grid = document.getElementById('catalogGrid'), nome = document.getElementById('detailName');
  const fichaAberta = () => document.getElementById('detailRecord').textContent.match(/REGISTRO\s+(\S+)/)?.[1];

  function calar() {
    if (!tocando) return;
    tocando.pause(); tocando = null; window.mxSilenciar?.(0);
  }
  async function rugir(id) {
    const path = rugidos.get(id);
    if (!path) return false;
    calar();
    const audio = tocando = new Audio(client.storage.from('rugidos').getPublicUrl(path).data.publicUrl);
    // A música do catálogo espera o rugido acabar.
    audio.addEventListener('loadedmetadata', () => { if (tocando === audio && Number.isFinite(audio.duration)) window.mxSilenciar?.(audio.duration + 0.3); });
    audio.addEventListener('ended', () => { if (tocando === audio) calar(); });
    window.mxSilenciar?.(5);
    try { await audio.play(); return true; } catch { if (tocando === audio) calar(); return false; }
  }
  window.mxRugir = rugir;

  const button = (text, className, run) => {
    const node = document.createElement('button'); node.type = 'button'; node.textContent = text; node.className = className;
    node.addEventListener('click', event => { event.stopPropagation(); run(); }); return node;
  };
  function cartoes() {
    grid?.querySelectorAll('.creature-card').forEach(card => {
      const id = card.querySelector('[data-creature]')?.dataset.creature, atual = card.querySelector('.roar-card');
      if (!id || !rugidos.has(id)) atual?.remove();
      else if (!atual) card.querySelector('.creature-art').append(button('🔊 Rugido', 'roar-card', () => rugir(id)));
    });
  }

  let aviso = '';
  function ficha() {
    document.getElementById('roarBox')?.remove();
    const id = fichaAberta();
    if (!id || (!rugidos.has(id) && !staff)) return;
    const box = document.createElement('div'); box.id = 'roarBox'; box.className = 'roar-box';
    if (rugidos.has(id)) { const ouvir = button('🔊 Ouvir rugido', 'chip', () => rugir(id)); ouvir.id = 'roarButton'; box.append(ouvir); }
    if (staff) {
      const input = document.createElement('input'); input.type = 'file'; input.accept = 'audio/*,.mp3,.m4a,.ogg,.wav,.webm,.aac'; input.id = 'roarFile'; input.hidden = true;
      input.addEventListener('change', () => { if (input.files[0]) enviar(id, input.files[0]); });
      const colocar = button(rugidos.has(id) ? '🎵 Trocar rugido' : '🎵 Colocar rugido', 'chip', () => input.click()); colocar.id = 'roarUpload';
      box.append(colocar, input);
      if (rugidos.has(id)) { const apagar = button('🗑 Apagar rugido', 'chip', () => remover(id)); apagar.id = 'roarDelete'; box.append(apagar); }
      const status = document.createElement('p'); status.id = 'roarStatus'; status.setAttribute('role', 'status'); status.textContent = aviso; box.append(status);
    }
    document.getElementById('detailOrigin').after(box);
  }
  const diz = text => { aviso = text; const node = document.getElementById('roarStatus'); if (node) node.textContent = text; };
  const desenha = () => { cartoes(); ficha(); };
  const erro = error => {
    if (/^MX:/.test(error?.message || '')) return error.message.slice(4).trim();
    if (/mx_roar|bucket not found|schema cache/i.test(error?.message || '')) return 'Falta rodar o rugidos.sql no Supabase.';
    return 'Não deu certo. Tente de novo.';
  };

  async function carregar() {
    if (!client) return;
    const {data, error} = await client.rpc('mx_roar_list');
    if (error) return; // SQL ainda não rodado: o site segue sem rugidos.
    rugidos = new Map((data || []).map(row => [row.creature_id, row.path])); desenha();
  }
  async function enviar(id, file) {
    if (ocupado) return;
    const tipo = TIPOS[file.name.split('.').pop().toLowerCase()] || (EXTENSAO[file.type] ? file.type : null);
    if (!tipo) return diz('Esse arquivo não é um áudio aceito. Use MP3, M4A, OGG, WAV, WEBM ou AAC.');
    if (file.size > MAXIMO) return diz('O áudio passou de 3 MB. Corte um pedaço menor.');
    ocupado = true; calar(); diz('Enviando…');
    try {
      const bucket = client.storage.from('rugidos'), path = `${id}/${crypto.randomUUID()}.${EXTENSAO[tipo]}`;
      const up = await bucket.upload(path, new Blob([file], {type: tipo}), {contentType: tipo});
      if (up.error) throw up.error;
      const {data: antigo, error} = await client.rpc('mx_roar_set', {p_creature: id, p_path: path});
      if (error) { await bucket.remove([path]); throw error; }
      if (antigo) await bucket.remove([antigo]);
      rugidos.set(id, path); aviso = 'Rugido salvo!'; desenha();
    } catch (error) { diz(erro(error)); } finally { ocupado = false; }
  }
  async function remover(id) {
    if (ocupado || !confirm('Apagar o rugido deste monstro?')) return;
    ocupado = true; calar(); diz('Apagando…');
    try {
      const {data: antigo, error} = await client.rpc('mx_roar_remove', {p_creature: id});
      if (error) throw error;
      if (antigo) await client.storage.from('rugidos').remove([antigo]);
      rugidos.delete(id); aviso = 'Rugido apagado.'; desenha();
    } catch (error) { diz(erro(error)); } finally { ocupado = false; }
  }

  document.addEventListener('mx:profile', event => {
    client = event.detail.client; staff = ['ADM', 'Desenvolvedor'].includes(event.detail.profile?.role);
    desenha(); carregar();
  });
  if (grid) new MutationObserver(cartoes).observe(grid, {childList: true});
  if (nome) new MutationObserver(() => { calar(); aviso = ''; ficha(); }).observe(nome, {childList: true});
  document.querySelectorAll('[data-close-modal]').forEach(node => node.addEventListener('click', calar));
})();
