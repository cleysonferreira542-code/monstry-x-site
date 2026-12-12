// Autenticação e perfil MONSTRY X — Supabase Auth.
(() => {
  const $ = id => document.getElementById(id);
  const message = $('authMessage');
  const configured = () => window.supabase && window.MONSTRY_SUPABASE_URL && window.MONSTRY_SUPABASE_ANON_KEY && !window.MONSTRY_SUPABASE_URL.includes('COLE_AQUI') && !window.MONSTRY_SUPABASE_ANON_KEY.includes('COLE_AQUI');
  let client = null;
  function showMessage(text, type='') { message.textContent = text; message.className = `auth-message ${type}`.trim(); }
  function switchMode(mode) {
    const login = mode === 'login';
    $('loginForm').hidden = !login; $('registerForm').hidden = login;
    $('showLogin').classList.toggle('selected', login); $('showRegister').classList.toggle('selected', !login);
    $('showLogin').setAttribute('aria-selected', String(login)); $('showRegister').setAttribute('aria-selected', String(!login));
    $('accountTitle').textContent = login ? 'Acessar sua conta' : 'Criar seu perfil';
    showMessage(login ? 'Entre com seu e-mail e senha.' : 'Crie sua conta para participar da comunidade.');
  }
  function renderProfile(user, profile) {
    if (!user) {
      $('profileAvatar').textContent='MX'; $('profileName').textContent='Visitante'; $('profileHandle').textContent='Entre ou crie uma conta';
      $('profileRole').textContent='Visitante'; $('profileContributions').textContent='0'; $('profileNote').textContent='Seu perfil e seu histórico aparecerão aqui depois do acesso.'; $('logoutButton').hidden=true; return;
    }
    const name = profile?.display_name || user.user_metadata?.display_name || 'Usuário MONSTRY X';
    const username = profile?.username || user.user_metadata?.username || 'perfil';
    $('profileAvatar').textContent = name.trim().slice(0,2).toUpperCase(); $('profileName').textContent=name;
    $('profileHandle').textContent='@'+username; $('profileRole').textContent=profile?.role || 'Membro';
    $('profileContributions').textContent=String(profile?.contributions_count ?? 0);
    $('profileNote').textContent='Conta conectada. O histórico de contribuições será preenchido quando a publicação comunitária for ativada.';
    $('logoutButton').hidden=false;
  }
  async function loadProfile(user) {
    const {data,error}=await client.from('profiles').select('display_name,username,role,contributions_count').eq('id',user.id).maybeSingle();
    if(error) { renderProfile(user,null); showMessage('Você entrou, mas não foi possível carregar os dados do perfil. Confira a configuração do banco.','error'); return; }
    renderProfile(user,data);
  }
  $('showLogin').addEventListener('click',()=>switchMode('login'));
  $('showRegister').addEventListener('click',()=>switchMode('register'));
  $('loginForm').addEventListener('submit',async e=>{
    e.preventDefault(); if(!client) return showMessage('Configure o Supabase antes de ativar o login.','error');
    const email=$('loginEmail').value.trim(), password=$('loginPassword').value;
    const {data,error}=await client.auth.signInWithPassword({email,password});
    if(error) return showMessage(error.message,'error');
    await loadProfile(data.user); showMessage('Login realizado com sucesso.','success');
  });
  $('registerForm').addEventListener('submit',async e=>{
    e.preventDefault(); if(!client) return showMessage('Configure o Supabase antes de ativar o cadastro.','error');
    const display_name=$('registerName').value.trim(), username=$('registerUsername').value.trim().toLowerCase();
    const email=$('registerEmail').value.trim(), password=$('registerPassword').value;
    if(!/^[a-zA-Z0-9_]{3,20}$/.test(username)) return showMessage('Use de 3 a 20 caracteres: letras, números ou _.','error');
    const {data,error}=await client.auth.signUp({email,password,options:{data:{display_name,username}}});
    if(error) return showMessage(error.message,'error');
    if(data.session) { await loadProfile(data.user); showMessage('Conta criada e acesso realizado!','success'); }
    else showMessage('Cadastro recebido! Verifique seu e-mail para confirmar a conta antes de entrar.','success');
  });
  $('logoutButton').addEventListener('click',async()=>{const {error}=await client.auth.signOut();if(error)return showMessage(error.message,'error');renderProfile(null,null);switchMode('login');showMessage('Você saiu da conta.','success');});
  if(!configured()) { showMessage('Interface pronta. Para ativar cadastro e login reais, configure a Project URL e a chave pública do Supabase em supabase-config.js e execute setup_supabase.sql no painel SQL.'); return; }
  client=window.supabase.createClient(window.MONSTRY_SUPABASE_URL,window.MONSTRY_SUPABASE_ANON_KEY);
  client.auth.onAuthStateChange((_event,session)=>{ if(session?.user) loadProfile(session.user); else renderProfile(null,null); });
  client.auth.getSession().then(({data})=>{ if(data.session?.user) loadProfile(data.session.user); });
})();
