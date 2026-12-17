// MONSTRY X — troca de idioma da interface e das fichas.
// Idiomas: Português (original), English, Español, 日本語, Français, Deutsch, Italiano, 한국어, 中文.
// Só o idioma escolhido é carregado (pasta idioma/): fonte.js (textos em português) + <código>.js (traduções).
// O que as pessoas escrevem (kaijus da comunidade, bios, mensagens) continua no idioma original.
(() => {
  const LANGS = [['pt', 'PT', 'Português'], ['en', 'EN', 'English'], ['es', 'ES', 'Español'], ['ja', 'JA', '日本語'], ['fr', 'FR', 'Français'], ['de', 'DE', 'Deutsch'], ['it', 'IT', 'Italiano'], ['ko', 'KO', '한국어'], ['zh', 'ZH', '中文']];
  const get = () => { try { return localStorage.getItem('mx-lang'); } catch { return null; } };
  const lang = LANGS.some(l => l[0] === get() && l[0] !== 'pt') ? get() : 'pt';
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
