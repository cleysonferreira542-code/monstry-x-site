// MONSTRY X — o "motor" do aplicativo instalado. Guarda uma cópia do site para abrir rápido e funcionar sem internet.
// Sempre tenta a internet primeiro (assim as atualizações chegam na hora) e só usa a cópia se estiver sem rede.
// Nunca guarda nada de contas, perfis, Supabase ou áudio/vídeo: só os arquivos do próprio site.
const VERSAO = 'mx-app-1';
const BASE = ['./', 'index.html', 'styles.css', 'interface.css', 'favicon.svg', 'favicon.png', 'manifest.webmanifest', 'icones/icone-192.png', 'icones/icone-512.png'];

self.addEventListener('install', evento => {
  evento.waitUntil(caches.open(VERSAO).then(c => Promise.all(BASE.map(u => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', evento => {
  evento.waitUntil(caches.keys().then(nomes => Promise.all(nomes.filter(n => n !== VERSAO).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', evento => {
  const pedido = evento.request, url = new URL(pedido.url);
  if (pedido.method !== 'GET' || url.origin !== self.location.origin) return;      // só arquivos do próprio site
  if (pedido.headers.has('range') || /\.(mp3|mp4|wav|ogg|webm)$/i.test(url.pathname)) return; // áudio e vídeo vão direto
  evento.respondWith((async () => {
    try {
      const resposta = await fetch(pedido);
      if (resposta && resposta.ok) { const copia = resposta.clone(); caches.open(VERSAO).then(c => c.put(pedido, copia)).catch(() => {}); }
      return resposta;
    } catch {
      const guardada = await caches.match(pedido, {ignoreSearch: false}) || await caches.match(pedido, {ignoreSearch: true});
      if (guardada) return guardada;
      if (pedido.mode === 'navigate') return (await caches.match('index.html')) || (await caches.match('./')) || Response.error();
      return Response.error();
    }
  })());
});
