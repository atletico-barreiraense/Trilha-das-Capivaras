// Guarda o jogo no aparelho para abrir sem internet. Com internet, busca sempre a versão nova primeiro.
const CACHE = 'capivaras-1';
const FILES = [
  './',
  'manifest.webmanifest',
  'css/estilo.css',
  'fonts/titan-one-latin-400-normal.woff2',
  'fonts/nunito-latin-700-normal.woff2',
  'fonts/nunito-latin-800-normal.woff2',
  'lib/three.min.js',
  'js/regras.js',
  'js/gerador.js',
  'js/quadros.js',
  'js/fases.js',
  'js/capitulos.js',
  'js/desenho2d.js',
  'js/modelos.js',
  'js/estado.js',
  'js/som.js',
  'js/partida.js',
  'js/telas.js',
  'js/mundo.js',
  'js/camera.js',
  'js/animacao.js',
  'js/extras.js',
  'js/inicio.js',
  'icones/icone-192.png',
  'icones/icone-512.png',
];
self.addEventListener('install', e =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then(c => c.addAll(FILES))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', e =>
  e.waitUntil(
    caches
      .keys()
      // O domínio é dividido com outros jogos: só apaga os caches deste
      .then(ks => Promise.all(ks.filter(k => k.startsWith('capivaras-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok) {
          const copy = r.clone();
          e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
        }
        return r;
      })
      .catch(async () => {
        const c = await caches.open(CACHE);
        return (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? c.match('./') : Response.error());
      }),
  );
});
