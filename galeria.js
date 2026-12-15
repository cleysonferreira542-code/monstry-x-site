// MONSTRY X — envio de imagens e galeria das fichas. As permissões ficam no banco (imagens.sql).
(() => {
  const url = window.MONSTRY_SUPABASE_URL, key = window.MONSTRY_SUPABASE_ANON_KEY;
  let client = null, user = null, profile = null, images = [], openId = null;
  const originals = {};
  const el = (tag, text, className) => { const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node; };
  const safe = link => typeof link === 'string' && link.startsWith(`${url}/storage/v1/object/public/perfis/`);

  // Reduz a imagem (sem cortar), converte para JPG e envia para a pasta da pessoa.
  window.mxUpload = async (supabase, userId, file, prefix) => {
    if (!['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('MX: use uma imagem JPG, PNG ou WEBP.');
    if (file.size > 15 * 1024 * 1024) throw new Error('MX: a imagem passa de 15 MB.');
    let bitmap;
    try { bitmap = await createImageBitmap(file); } catch { throw new Error('MX: não foi possível abrir essa imagem.'); }
    const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext('2d');
    context.fillStyle = '#080b10'; context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    const path = `${userId}/${prefix}-${Date.now()}.jpg`;
    const storage = supabase.storage.from('perfis');
    const {error} = await storage.upload(path, blob, {contentType: 'image/jpeg'});
    if (error) throw new Error('MX: não foi possível enviar a imagem.');
    return {url: storage.getPublicUrl(path).data.publicUrl, remove: () => storage.remove([path])};
  };

  function restoreCovers() {
    for (const [id, original] of Object.entries(originals)) { if (original) dossier[id] = original; else delete dossier[id]; delete originals[id]; }
  }

  function applyCovers() {
    restoreCovers();
    for (const image of images.filter(i => i.is_cover && safe(i.image_url))) {
      originals[image.creature_id] = dossier[image.creature_id];
      dossier[image.creature_id] = {...dossier[image.creature_id], photo: image.image_url, credit: image.credit, photoNote: ''};
    }
    renderCatalog();
  }

  window.mxRestoreCovers = restoreCovers;
  window.mxApplyCovers = applyCovers;

  async function load() {
    if (!url || !key || url.includes('COLE_AQUI')) return;
    try {
      const response = await fetch(`${url}/rest/v1/mx_gallery?select=*&order=created_at`, {headers: {apikey: key}});
      if (!response.ok) return; // imagens.sql ainda não foi executado
      images = await response.json();
      applyCovers(); drawGallery();
    } catch { /* sem conexão: o catálogo continua funcionando */ }
  }

  function drawGallery() {
    document.getElementById('mxGallery')?.remove();
    if (!openId) return;
    const staff = ['ADM','Desenvolvedor'].includes(profile?.role); // equipe
    const item = Object.values(creatures).flat().find(c => c.id === openId);
    const owner = Boolean(profile?.username && /^COM-/.test(openId || '') && item?.author === profile.username); // quem criou o kaiju na Comunidade
    const developer = staff || owner; // pode colocar e tirar fotos
    const list = images.filter(i => i.creature_id === openId && safe(i.image_url));
    if (!list.length && !developer) return;
    const box = el('section', '', 'detail-section'); box.id = 'mxGallery';
    box.append(el('h3', 'Galeria'));
    const grid = el('div', '', 'gallery-grid');
    for (const image of list) {
      const figure = el('figure'); figure.dataset.id = image.id;
      const link = el('a'); link.href = image.image_url; link.target = '_blank'; link.rel = 'noopener';
      const img = el('img'); img.src = image.image_url; img.alt = image.credit || 'Imagem do kaiju'; img.loading = 'lazy';
      link.append(img); figure.append(link);
      const nomes = {capa: 'Capa', principal: 'Principal', altura: 'Altura', lado: 'De lado', cima: 'De cima', baixo: 'De baixo', completo: 'Titã completo', autor: 'Foto do autor'};
      const legenda = [nomes[image.label], image.credit].filter(Boolean).join(' · ');
      if (legenda) figure.append(el('figcaption', legenda));
      if (developer) {
        const remove = el('button', 'Remover', 'chip'); remove.type = 'button';
        remove.addEventListener('click', async () => {
          if (!confirm('Remover esta imagem da ficha?')) return;
          const {error} = await client.rpc('remove_gallery_image', {p_id: image.id});
          if (!error) load();
        });
        figure.append(remove);
      }
      grid.append(figure);
    }
    box.append(grid);
    if (developer) box.append(addForm());
    document.getElementById('detailExtra').prepend(box);
  }

  function addForm() {
    const form = el('form', '', 'gallery-form');
    const file = el('input'); file.type = 'file'; file.accept = 'image/jpeg,image/png,image/webp'; file.required = true; file.id = 'galleryFile'; file.setAttribute('aria-label', 'Imagem');
    const credit = el('input'); credit.placeholder = 'Crédito (opcional)'; credit.maxLength = 200; credit.id = 'galleryCredit';
    const tipo = el('select'); tipo.id = 'galleryLabel'; tipo.setAttribute('aria-label', 'Tipo da foto (opcional)');
    for (const [v, t] of [['', 'Tipo da foto (opcional)'], ['capa', 'Capa'], ['principal', 'Principal'], ['altura', 'Mostrando a altura'], ['lado', 'De lado'], ['cima', 'De cima'], ['baixo', 'De baixo'], ['completo', 'Titã completo'], ['autor', 'Foto do autor']]) { const o = el('option', t); o.value = v; tipo.append(o); }
    const label = el('label'); const cover = el('input'); cover.type = 'checkbox'; cover.id = 'galleryCover'; label.append(cover, ' Usar como capa');
    const button = el('button', 'Adicionar imagem', 'button button-primary'); button.type = 'submit';
    const message = el('p', '', 'auth-message');
    form.append(file, credit, tipo, label, button, message);
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const creature = openId; button.disabled = true; message.textContent = 'Enviando...';
      try {
        const upload = await window.mxUpload(client, user.id, file.files[0], 'galeria');
        const {error} = await client.rpc('add_gallery_image', {p_creature: creature, p_url: upload.url, p_credit: credit.value, p_cover: cover.checked, p_label: tipo.value});
        if (error) { await upload.remove(); throw new Error(`Não deu certo. Motivo: ${error.message} (${error.code || 'sem código'})`); }
        await load();
      } catch (error) {
        message.textContent = String(error.message).replace('MX: ', ''); button.disabled = false;
      }
    });
    return form;
  }

  document.addEventListener('mx:profile', event => { ({client, user, profile} = event.detail); drawGallery(); });
  // Roda depois do script.js abrir a ficha.
  document.getElementById('catalogGrid').addEventListener('click', event => {
    const button = event.target.closest('[data-creature]');
    if (button) { openId = button.dataset.creature; drawGallery(); }
  });
  load();
})();
