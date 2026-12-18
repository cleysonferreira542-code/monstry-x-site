// MONSTRY X — troca de idioma da interface e das fichas.
// Idiomas: Português (original), English, Español, 日本語, Français, Deutsch, Italiano, 한국어, 中文.
// Só o idioma escolhido é carregado (pasta idioma/): fonte.js (textos em português) + <código>.js (traduções).
// O que as pessoas escrevem (kaijus da comunidade, bios, mensagens) continua no idioma original.
(() => {
  const LANGS = [['pt', 'PT', 'Português'], ['en', 'EN', 'English'], ['es', 'ES', 'Español'], ['ja', 'JA', '日本語'], ['fr', 'FR', 'Français'], ['de', 'DE', 'Deutsch'], ['it', 'IT', 'Italiano'], ['ko', 'KO', '한국어'], ['zh', 'ZH', '中文']];
  const get = () => { try { return localStorage.getItem('mx-lang'); } catch { return null; } };
  // Primeira visita (nada escolhido ainda): o idioma vem do navegador e, se ele não ajudar, do fuso horário (país).
  // Nada é enviado para fora e nada é guardado: quando a pessoa escolhe um idioma, a escolha dela passa a valer.
  const SUPORTADOS = ['pt', 'en', 'es', 'ja', 'fr', 'de', 'it', 'ko', 'zh'];
  const PAIS_ES = ['Europe/Madrid', 'Atlantic/Canary', 'Africa/Ceuta', 'America/Mexico_City', 'America/Monterrey', 'America/Merida', 'America/Cancun', 'America/Tijuana', 'America/Hermosillo', 'America/Chihuahua', 'America/Mazatlan', 'America/Bogota', 'America/Lima', 'America/Santiago', 'America/Caracas', 'America/Montevideo', 'America/Asuncion', 'America/La_Paz', 'America/Guayaquil', 'America/Havana', 'America/Panama', 'America/Costa_Rica', 'America/Guatemala', 'America/El_Salvador', 'America/Tegucigalpa', 'America/Managua', 'America/Santo_Domingo', 'America/Puerto_Rico', 'America/Buenos_Aires'];
  const PAIS_PT = ['America/Sao_Paulo', 'America/Fortaleza', 'America/Manaus', 'America/Belem', 'America/Bahia', 'America/Recife', 'America/Cuiaba', 'America/Campo_Grande', 'America/Rio_Branco', 'America/Noronha', 'America/Porto_Velho', 'America/Boa_Vista', 'America/Araguaina', 'America/Maceio', 'America/Santarem', 'America/Eirunepe', 'Europe/Lisbon', 'Atlantic/Azores', 'Atlantic/Madeira', 'Africa/Luanda', 'Africa/Maputo'];
  const PAIS_FR = ['Europe/Paris', 'Europe/Monaco', 'Africa/Dakar', 'Africa/Abidjan', 'Africa/Algiers', 'Africa/Tunis', 'Africa/Casablanca', 'America/Martinique', 'Indian/Reunion'];
  const PAIS_ZH = ['Asia/Shanghai', 'Asia/Chongqing', 'Asia/Harbin', 'Asia/Urumqi', 'Asia/Taipei', 'Asia/Hong_Kong', 'Asia/Macau'];
  const PAIS_DE = ['Europe/Berlin', 'Europe/Vienna', 'Europe/Zurich', 'Europe/Busingen', 'Europe/Vaduz'];
  const PAIS_IT = ['Europe/Rome', 'Europe/San_Marino', 'Europe/Vatican'];
  function detecta() {
    try {
      for (const tag of (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language])) {
        const base = String(tag || '').toLowerCase().split('-')[0];
        if (SUPORTADOS.includes(base)) return base;
      }
    } catch { /* segue para o fuso */ }
    let fuso = '';
    try { fuso = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* sem fuso */ }
    if (fuso === 'Asia/Tokyo') return 'ja';
    if (fuso === 'Asia/Seoul') return 'ko';
    if (PAIS_ZH.includes(fuso)) return 'zh';
    if (PAIS_FR.includes(fuso)) return 'fr';
    if (PAIS_DE.includes(fuso)) return 'de';
    if (PAIS_IT.includes(fuso)) return 'it';
    if (PAIS_PT.includes(fuso)) return 'pt';
    if (PAIS_ES.includes(fuso) || fuso.startsWith('America/Argentina/')) return 'es';
    return fuso ? 'en' : 'pt';
  }
  const salvo = get();
  const lang = salvo ? (LANGS.some(l => l[0] === salvo && l[0] !== 'pt') ? salvo : 'pt') : detecta();
  window.MX_LANG = lang;

  const picker = document.createElement('select'); picker.id = 'langSelect'; picker.className = 'lang-select no-i18n'; picker.setAttribute('aria-label', 'Idioma / Language');
  for (const [value, label, name] of LANGS) { const o = new Option(label, value); o.title = name; picker.append(o); }
  picker.value = lang;
  // Recarregar garante que a página inteira venha no idioma escolhido.
  picker.addEventListener('change', () => { try { localStorage.setItem('mx-lang', picker.value); } catch { return; } location.reload(); });
  const mount = () => document.querySelector('.topbar .login-link')?.before(picker);
  if (document.querySelector('.topbar .login-link')) mount(); else document.addEventListener('DOMContentLoaded', mount, {once: true});
  if (lang === 'pt') return;
  // Carrega as traduções antes dos outros scripts da página (document.write bloqueia o carregamento até terminar).
  document.write(`<script src="idioma/fonte.js?v=19"><\/script><script src="idioma/${lang}.js?v=19"><\/script><script src="idioma/motor.js?v=12"><\/script>`);
})();
