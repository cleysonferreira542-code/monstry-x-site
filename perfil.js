// MONSTRY X — personalização do perfil. As regras são conferidas no banco (perfil.sql).
(() => {
  const $ = id => document.getElementById(id);
  const form = $('profileForm'), editButton = $('editProfileButton');
  let client = null, user = null, profile = null;

  const say = (text, type='') => { $('profileMessage').textContent = text; $('profileMessage').className = `auth-message ${type}`.trim(); };
  const safeImage = url => typeof url === 'string' && url.startsWith(`${window.MONSTRY_SUPABASE_URL}/storage/v1/object/public/perfis/`);
  function close() { form.hidden = true; form.reset(); say(''); }

  document.addEventListener('mx:profile', event => {
    const sameUser = user && event.detail.user && user.id === event.detail.user.id;
    ({client, user, profile} = event.detail);
    if (!sameUser) close();
    const avatar = $('profileAvatar'), banner = $('profileBanner');
    if (safeImage(profile?.avatar_url)) {
      const img = document.createElement('img'); img.src = profile.avatar_url; img.alt = 'Foto de perfil';
      avatar.replaceChildren(img);
    }
    banner.hidden = !safeImage(profile?.banner_url);
    banner.style.backgroundImage = banner.hidden ? '' : `url("${encodeURI(profile.banner_url)}")`;
    $('profileBio').textContent = profile?.bio || '';
    // Só mostra o botão quando o perfil.sql já foi executado.
    editButton.hidden = !(user && profile && 'bio' in profile);
    const login = document.querySelector('.login-link');
    login.firstChild.textContent = user ? `${profile?.username || 'Minha conta'} ` : 'Entrar ';
  });

  editButton.addEventListener('click', () => {
    if (!form.hidden) return close();
    form.reset(); say('');
    $('editUsername').value = profile.username;
    $('editUsername').readOnly = profile.role === 'Desenvolvedor' && profile.username.toLowerCase() === 'clecle2972';
    $('editBio').value = profile.bio || '';
    form.hidden = false;
  });
  $('cancelProfileButton').addEventListener('click', close);

  // Redimensiona e converte para JPG, o que também recusa arquivos que não são imagem.
  async function prepare(file, width, height) {
    if (!['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('MX: use uma imagem JPG, PNG ou WEBP.');
    if (file.size > 15 * 1024 * 1024) throw new Error('MX: a imagem passa de 15 MB.');
    let image;
    try { image = await createImageBitmap(file); } catch { throw new Error('MX: não foi possível abrir essa imagem.'); }
    const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
    const scale = Math.max(width / image.width, height / image.height);
    const w = image.width * scale, h = image.height * scale;
    canvas.getContext('2d').drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
    return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('MX: falha ao preparar a imagem.')), 'image/jpeg', 0.85));
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const username = $('editUsername').value.trim().replace(/\s+/g, ' ');
    const bio = $('editBio').value.trim();
    if (username !== profile.username && !/^[A-Za-z0-9_ ]{3,24}$/.test(username)) return say('Nome: de 3 a 24 letras sem acento, números, espaços ou _.', 'error');
    const save = $('saveProfileButton');
    const storage = client.storage.from('perfis');
    const uploaded = [], old = [];
    const urls = {avatar: profile.avatar_url, banner: profile.banner_url};
    let saved = false;
    save.disabled = true; say('Salvando...');
    try {
      for (const [kind, input, width, height] of [['avatar','editAvatar',400,400], ['banner','editBanner',1200,400]]) {
        const file = $(input).files[0];
        if (!file) continue;
        const path = `${user.id}/${kind}-${Date.now()}.jpg`;
        const {error} = await storage.upload(path, await prepare(file, width, height), {contentType: 'image/jpeg'});
        if (error) throw new Error('MX: não foi possível enviar a imagem. Confira se o perfil.sql foi executado.');
        uploaded.push(path);
        if (safeImage(urls[kind])) old.push(urls[kind].split('/public/perfis/')[1]);
        urls[kind] = storage.getPublicUrl(path).data.publicUrl;
      }
      const {error} = await client.rpc('update_my_profile', {new_username: username, new_bio: bio, new_avatar_url: urls.avatar, new_banner_url: urls.banner});
      if (error) throw error;
      saved = true;
      if (old.length) await storage.remove(old);
      close();
      document.dispatchEvent(new CustomEvent('mx:reload'));
      say('Perfil salvo!', 'success');
    } catch (error) {
      if (!saved && uploaded.length) await storage.remove(uploaded);
      const text = String(error?.message || '');
      say(text.startsWith('MX: ') ? text.slice(4) : 'Não foi possível salvar. Verifique a conexão e tente de novo.', 'error');
    } finally { save.disabled = false; }
  });
})();
