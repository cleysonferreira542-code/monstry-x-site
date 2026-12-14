// MONSTRY X — autenticação, perfis e gerenciamento restrito de equipe.
(() => {
  const $ = id => document.getElementById(id);
  const message = $('authMessage');
  const configured = () => window.supabase && window.MONSTRY_SUPABASE_URL && window.MONSTRY_SUPABASE_ANON_KEY && !window.MONSTRY_SUPABASE_URL.includes('COLE_AQUI') && !window.MONSTRY_SUPABASE_ANON_KEY.includes('COLE_AQUI');
  let client = null;
  function showMessage(text, type='') { message.textContent = text; message.className = `auth-message ${type}`.trim(); }
  function showTeamMessage(text, type='') { $('teamMessage').textContent = text; $('teamMessage').className = `auth-message ${type}`.trim(); }
  function isSecretKey(key) {
    if (key.startsWith('sb_secret_')) return true;
    try { return JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role === 'service_role'; }
    catch { return false; }
  }
  function translate(error) {
    const text = String(error?.message || '').toLowerCase();
    if (text.includes('invalid login')) return 'E-mail ou senha incorretos.';
    if (text.includes('not confirmed')) return 'Confirme seu e-mail antes de entrar.';
    if (text.includes('already registered')) return 'Este e-mail já tem uma conta. Use "Entrar".';
    if (text.includes('database error')) return 'Não foi possível criar a conta. Esse nome de usuário pode já estar em uso.';
    if (text.includes('rate limit') || text.includes('security purposes')) return 'Muitas tentativas. Aguarde um pouco e tente de novo.';
    if (text.includes('not authorized')) return 'O envio de e-mail ainda não está configurado para este endereço.';
    if (text.includes('password')) return 'Senha não aceita. Use uma senha mais forte, com pelo menos 8 caracteres.';
    if (text.includes('fetch') || text.includes('network')) return 'Sem conexão com o servidor. Verifique a internet.';
    return 'Não foi possível concluir. Tente novamente.';
  }
  function switchMode(mode) {
    const login = mode === 'login';
    $('loginForm').hidden = !login; $('registerForm').hidden = login;
    $('showLogin').classList.toggle('selected', login); $('showRegister').classList.toggle('selected', !login);
    $('showLogin').setAttribute('aria-selected', String(login)); $('showRegister').setAttribute('aria-selected', String(!login));
    $('accountTitle').textContent = login ? 'Acessar sua conta' : 'Criar seu perfil';
    showMessage(login ? 'Entre com seu e-mail e senha.' : 'Escolha seu nome de usuário, e-mail e senha.');
  }
  function renderProfile(user, profile) {
    $('developerPanel').hidden = profile?.role !== 'Desenvolvedor';
    $('accountCard').hidden = Boolean(user);
    document.querySelector('.account-layout').classList.toggle('logged', Boolean(user));
    // Depois de desenhar o cartão básico, o perfil.js completa foto, banner e biografia.
    queueMicrotask(()=>document.dispatchEvent(new CustomEvent('mx:profile',{detail:{client,user,profile}})));
    if (!user) {
      $('profileAvatar').textContent='MX'; $('profileName').textContent='Visitante'; $('profileHandle').textContent='Entre ou crie uma conta';
      $('profileRole').textContent='Visitante'; $('profileContributions').textContent='0'; $('profileNote').textContent='Seu perfil e seu histórico aparecerão aqui depois do acesso.'; $('logoutButton').hidden=true; return;
    }
    const username = profile?.username || 'perfil';
    $('profileAvatar').textContent = username.trim().slice(0,2).toUpperCase(); $('profileName').textContent=username;
    $('profileHandle').textContent='@'+username; $('profileRole').textContent=profile?.role || 'Membro';
    $('profileContributions').textContent=String(profile?.contributions_count ?? 0);
    $('profileNote').textContent=profile?.role === 'Desenvolvedor' ? 'Conta de Desenvolvedor. Você controla as permissões da equipe.' : profile?.role === 'ADM' ? 'Conta ADM com permissões administrativas limitadas.' : 'Conta conectada à comunidade MONSTRY X.';
    $('logoutButton').hidden=false;
  }
  async function loadProfile(user) {
    const {data,error}=await client.from('profiles').select('*').eq('id',user.id).maybeSingle();
    if(error || !data) { renderProfile(user,null); showMessage('Você entrou, mas não foi possível carregar seu perfil. Confira se o SQL atualizado foi executado.','error'); return; }
    renderProfile(user,data);
  }
  document.addEventListener('mx:reload',async()=>{const {data}=await client.auth.getSession(); if(data.session?.user) loadProfile(data.session.user);});
  $('showLogin').addEventListener('click',()=>switchMode('login'));
  $('showRegister').addEventListener('click',()=>switchMode('register'));
  $('loginForm').addEventListener('submit',async e=>{
    e.preventDefault(); if(!client) return showMessage('Configure o Supabase antes de ativar o login.','error');
    const email=$('loginEmail').value.trim(), password=$('loginPassword').value;
    const {data,error}=await client.auth.signInWithPassword({email,password});
    if(error) return showMessage(translate(error),'error');
    await loadProfile(data.user); showMessage('Login realizado com sucesso.','success');
  });
  $('registerForm').addEventListener('submit',async e=>{
    e.preventDefault(); if(!client) return showMessage('Configure o Supabase antes de ativar o cadastro.','error');
    const username=$('registerUsername').value.trim().replace(/\s+/g,' ');
    const email=$('registerEmail').value.trim(), password=$('registerPassword').value;
    if(!/^[A-Za-z0-9_ ]{3,24}$/.test(username)) return showMessage('Use de 3 a 24 caracteres: letras, números, espaços ou _.','error');
    if(username.toLowerCase()==='clecle2972') return showMessage('Esse nome de usuário é reservado. Escolha outro.','error');
    const {data,error}=await client.auth.signUp({email,password,options:{data:{username},emailRedirectTo:location.origin+location.pathname}});
    if(error) return showMessage(translate(error),'error');
    if(data.session) { await loadProfile(data.user); showMessage('Conta criada e acesso realizado!','success'); }
    else showMessage('Cadastro recebido! Verifique seu e-mail para confirmar a conta antes de entrar.','success');
  });
  $('grantAdmForm').addEventListener('submit',async e=>{
    e.preventDefault(); if(!client) return showTeamMessage('Supabase não configurado.','error');
    const username=$('admUsername').value.trim().replace(/\s+/g,' ');
    if(username.toLowerCase()==='clecle2972') return showTeamMessage('A conta do Desenvolvedor não pode receber o cargo ADM.','error');
    const {data,error}=await client.rpc('grant_monstry_adm',{target_username:username});
    if(error) return showTeamMessage('Não foi possível conceder o cargo. Confira se o SQL atualizado foi executado e se esta é a conta Desenvolvedor.','error');
    if(!data) return showTeamMessage('Conta não encontrada. Confira o nome de usuário exato.','error');
    $('admUsername').value=''; showTeamMessage(`Cargo ADM concedido a ${username}.`,'success');
  });
  $('logoutButton').addEventListener('click',async()=>{const {error}=await client.auth.signOut();if(error)return showMessage(translate(error),'error');renderProfile(null,null);switchMode('login');showMessage('Você saiu da conta.','success');});
  if(!configured()) { showMessage('Para ativar cadastro e login, configure a Project URL e a chave pública do Supabase e execute setup_supabase.sql.'); return; }
  if(isSecretKey(window.MONSTRY_SUPABASE_ANON_KEY)) return showMessage('Chave secreta detectada em supabase-config.js. Remova e use a chave publishable.','error');
  try { client=window.supabase.createClient(window.MONSTRY_SUPABASE_URL,window.MONSTRY_SUPABASE_ANON_KEY); }
  catch { return showMessage('Endereço do Supabase inválido em supabase-config.js.','error'); }
  // O setTimeout evita travar o Supabase ao consultar o banco dentro do aviso de sessão (que já cobre a sessão salva).
  client.auth.onAuthStateChange((_event,session)=>setTimeout(()=>{ if(session?.user) loadProfile(session.user); else renderProfile(null,null); },0));
})();
