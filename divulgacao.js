// MONSTRY X — aba Divulgação: canais do Nul (um por idioma) e canais dos amigos.
// Os textos desta aba ficam aqui dentro, nos 9 idiomas, e não passam pelo tradutor automático (classe no-i18n).
(() => {
  'use strict';
  const section = document.getElementById('divulgacao');
  if (!section) return;
  const LANG = ['pt', 'en', 'es', 'ja', 'fr', 'de', 'it', 'ko', 'zh'].includes(window.MX_LANG) ? window.MX_LANG : 'pt';

  const T = {
    pt: {nav: 'Divulgação', eyebrow: 'DIVULGAÇÃO', title: 'Divulgação', intro: 'Siga o Nul no YouTube no seu idioma e conheça os canais dos amigos do MONSTRY X.', tabNul: 'Canais do Nul', tabFriends: 'Amigos', introFriends: 'Canais dos amigos que ajudam a cuidar do MONSTRY X.', open: 'Abrir no YouTube', mine: 'Seu idioma', main: 'Canal principal', admin: 'ADM do MONSTRY X'},
    en: {nav: 'Promotion', eyebrow: 'PROMOTION', title: 'Promotion', intro: "Follow Nul on YouTube in your language and discover the channels of MONSTRY X's friends.", tabNul: "Nul's channels", tabFriends: 'Friends', introFriends: 'Channels of the friends who help run MONSTRY X.', open: 'Open on YouTube', mine: 'Your language', main: 'Main channel', admin: 'MONSTRY X admin'},
    es: {nav: 'Difusión', eyebrow: 'DIFUSIÓN', title: 'Difusión', intro: 'Sigue a Nul en YouTube en tu idioma y conoce los canales de los amigos de MONSTRY X.', tabNul: 'Canales de Nul', tabFriends: 'Amigos', introFriends: 'Canales de los amigos que ayudan a cuidar MONSTRY X.', open: 'Abrir en YouTube', mine: 'Tu idioma', main: 'Canal principal', admin: 'Admin de MONSTRY X'},
    ja: {nav: '宣伝', eyebrow: '宣伝', title: '宣伝', intro: 'あなたの言語でYouTubeのヌルをフォローして、MONSTRY X の友達のチャンネルもチェックしよう。', tabNul: 'ヌルのチャンネル', tabFriends: '友達', introFriends: 'MONSTRY X の運営を手伝ってくれている友達のチャンネルです。', open: 'YouTubeで開く', mine: 'あなたの言語', main: 'メインチャンネル', admin: 'MONSTRY X の管理者'},
    fr: {nav: 'Promotion', eyebrow: 'PROMOTION', title: 'Promotion', intro: 'Suivez Nul sur YouTube dans votre langue et découvrez les chaînes des amis de MONSTRY X.', tabNul: 'Les chaînes de Nul', tabFriends: 'Amis', introFriends: 'Les chaînes des amis qui aident à faire vivre MONSTRY X.', open: 'Ouvrir sur YouTube', mine: 'Votre langue', main: 'Chaîne principale', admin: 'Admin de MONSTRY X'},
    de: {nav: 'Kanäle', eyebrow: 'KANÄLE', title: 'Kanäle', intro: 'Folge Nul auf YouTube in deiner Sprache und entdecke die Kanäle der Freunde von MONSTRY X.', tabNul: 'Nuls Kanäle', tabFriends: 'Freunde', introFriends: 'Kanäle der Freunde, die bei MONSTRY X mithelfen.', open: 'Auf YouTube öffnen', mine: 'Deine Sprache', main: 'Hauptkanal', admin: 'MONSTRY-X-Admin'},
    it: {nav: 'Promozione', eyebrow: 'PROMOZIONE', title: 'Promozione', intro: 'Segui Nul su YouTube nella tua lingua e scopri i canali degli amici di MONSTRY X.', tabNul: 'I canali di Nul', tabFriends: 'Amici', introFriends: 'I canali degli amici che aiutano a gestire MONSTRY X.', open: 'Apri su YouTube', mine: 'La tua lingua', main: 'Canale principale', admin: 'Admin di MONSTRY X'},
    ko: {nav: '홍보', eyebrow: '홍보', title: '홍보', intro: '내 언어로 YouTube에서 눌을 팔로우하고 MONSTRY X 친구들의 채널도 만나 보세요.', tabNul: '눌의 채널', tabFriends: '친구들', introFriends: 'MONSTRY X 운영을 돕는 친구들의 채널입니다.', open: 'YouTube에서 열기', mine: '내 언어', main: '메인 채널', admin: 'MONSTRY X 관리자'},
    zh: {nav: '推广', eyebrow: '推广', title: '推广', intro: '用你的语言在 YouTube 上关注 Nul，也来看看 MONSTRY X 朋友们的频道。', tabNul: 'Nul 的频道', tabFriends: '朋友', introFriends: '帮助运营 MONSTRY X 的朋友们的频道。', open: '在 YouTube 上打开', mine: '你的语言', main: '主频道', admin: 'MONSTRY X 管理员'}
  };
  const t = T[LANG];

  const YT = 'https://www.youtube.com/';
  // Canais do Nul, na ordem em que foram criados. "lang" liga o canal ao idioma do site.
  const CANAIS = [
    {lang: 'pt', nome: 'Nul', idioma: 'Português', url: YT + '@nul-h8y', principal: true},
    {lang: 'en', nome: 'Nul English', idioma: 'English', url: YT + 'channel/UC4JTwonb7fAm5CcTPqabRlQ'},
    {lang: 'es', nome: 'Nul Español', idioma: 'Español', url: YT + 'channel/UC8i7Zn3uvlnuaR2-h5qzNyA'},
    {lang: 'ja', nome: 'Nul 日本語', idioma: '日本語', url: YT + 'channel/UCAowcgCBmM0VWfFUVZuNDdw'},
    {lang: 'fr', nome: 'Nul Français', idioma: 'Français', url: YT + 'channel/UCfuuKTzIajT9LhNoLOQOZCA'},
    {lang: 'de', nome: 'Nul Deutsch', idioma: 'Deutsch', url: YT + 'channel/UC4RVE4uzQKRuzsS4nzkpPiQ'},
    {lang: 'it', nome: 'Nul Italiano', idioma: 'Italiano', url: YT + 'channel/UC9PWpoeku6eWA6IwkO12qAg'},
    {lang: 'ko', nome: 'Nul 한국어', idioma: '한국어', url: YT + 'channel/UCnx0RvVkSO6VTwRsWeRvpEg'},
    {lang: 'zh', nome: 'Nul 中文', idioma: '中文', url: YT + 'channel/UCPoVNgMfYzE2PXabsXu4_hw'}
  ];
  const AMIGOS = [
    {nome: 'Crazinho', arroba: '@ckrasin_psychedelic', url: YT + '@ckrasin_psychedelic'},
    {nome: 'Arcanjo', arroba: '@teoria_do_caos1', url: YT + '@teoria_do_caos1'}
  ];

  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };

  // Nome do menu no idioma escolhido
  const nav = document.querySelector('a.nav-link[href="#divulgacao"]');
  if (nav) { nav.textContent = t.nav; nav.classList.add('no-i18n'); }

  const style = el('style');
  style.textContent = `
#divulgacao .section-heading h2{font-size:clamp(28px,9vw,48px);overflow-wrap:anywhere}
#divulgacao .dv-abas{display:flex;gap:8px;margin-bottom:22px;flex-wrap:wrap}
#divulgacao .dv-grade{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
#divulgacao .dv-card{display:flex;flex-direction:column;gap:8px;background:linear-gradient(145deg,#151b24,#0e1218);border:1px solid var(--line);padding:22px;position:relative}
#divulgacao .dv-card.dv-meu{border-color:#e33b42;box-shadow:0 0 0 1px #e33b4255,0 0 22px #e33b4233}
#divulgacao .dv-card h3{font:700 27px 'Barlow Condensed';margin:6px 0 0}
#divulgacao .dv-card p{color:var(--muted);font-size:12px;margin:0}
#divulgacao .dv-etiqueta{display:flex;gap:6px;flex-wrap:wrap;min-height:20px}
#divulgacao .dv-etiqueta b{font-size:9px;letter-spacing:1.4px;text-transform:uppercase;padding:4px 8px;border:1px solid #8e3039;background:#39191f;color:#fff}
#divulgacao .dv-card .button{margin-top:auto;align-self:flex-start;text-decoration:none}
#divulgacao .dv-intro{color:var(--muted);font-size:13px;line-height:1.8;margin:0 0 22px;max-width:680px}
@media(max-width:900px){#divulgacao .dv-grade{grid-template-columns:1fr 1fr}}
@media(max-width:560px){#divulgacao .dv-grade{grid-template-columns:1fr}}`;
  document.head.append(style);

  section.classList.add('no-i18n');
  const cab = el('div', '', 'section-heading');
  const bloco = el('div');
  bloco.append(el('p', t.eyebrow, 'eyebrow'), el('h2', t.title));
  cab.append(bloco, el('p', t.intro));
  const abas = el('div', '', 'dv-abas');
  const area = el('div');
  section.replaceChildren(cab, abas, area);

  function card(info) {
    const c = el('article', '', 'dv-card');
    const et = el('div', '', 'dv-etiqueta');
    if (info.lang === LANG) { c.classList.add('dv-meu'); et.append(el('b', t.mine)); }
    if (info.principal) et.append(el('b', t.main));
    if (info.admin) et.append(el('b', t.admin));
    const a = el('a', t.open, 'button button-primary');
    a.href = info.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    c.append(et, el('h3', info.nome), el('p', info.idioma || info.arroba), a);
    return c;
  }

  function mostra(qual) {
    area.replaceChildren();
    const grade = el('div', '', 'dv-grade');
    if (qual === 'nul') {
      // O canal do idioma da pessoa vem primeiro; os outros seguem na ordem de sempre.
      const lista = [...CANAIS].sort((x, y) => (y.lang === LANG) - (x.lang === LANG));
      for (const info of lista) grade.append(card(info));
    } else {
      area.append(el('p', t.introFriends, 'dv-intro'));
      for (const info of AMIGOS) grade.append(card({...info, admin: true}));
    }
    area.append(grade);
    for (const b of abas.children) b.classList.toggle('selected', b.dataset.aba === qual);
  }
  for (const [id, rotulo] of [['nul', t.tabNul], ['amigos', t.tabFriends]]) {
    const b = el('button', rotulo, 'chip'); b.type = 'button'; b.dataset.aba = id;
    b.addEventListener('click', () => mostra(id));
    abas.append(b);
  }
  mostra('nul');
})();
