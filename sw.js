// Guarda o jogo no aparelho para abrir sem internet. Com internet, busca sempre a versão nova primeiro.
const CACHE = 'capivaras-2';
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
  'js/progresso.js',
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
const URLS = new Set(FILES.map(f => new URL(f, self.registration.scope).href)),
  offline = new Set(); // páginas abertas com a cópia guardada: elas não misturam arquivos novos e antigos
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(no, ms, new Error('demorou')))]);

self.addEventListener('install', e =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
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
  const url = new URL(e.request.url);
  url.search = url.hash = '';
  if (url.href.endsWith('/index.html')) url.href = url.href.slice(0, -10);
  // Só os arquivos do jogo passam pelo cache; nada além deles é guardado
  if (e.request.method !== 'GET' || !URLS.has(url.href)) return;
  const page = e.request.mode === 'navigate',
    kept = () => caches.open(CACHE).then(c => c.match(url.href));
  e.respondWith(
    (async () => {
      if (!page && offline.has(e.clientId)) {
        const r = await kept();
        if (r) return r;
      }
      try {
        // 'no-cache' confere com o servidor se o arquivo mudou, para nunca juntar versões diferentes
        const net = fetch(e.request, { cache: 'no-cache' }),
          r = await within(net, page ? 5000 : 8000);
        if (r.ok && r.type === 'basic' && !r.redirected) {
          const copy = r.clone();
          e.waitUntil(caches.open(CACHE).then(c => c.put(url.href, copy)));
        }
        if (r.status < 500) return r;
        throw new Error('servidor fora do ar');
      } catch (err) {
        const r = await kept();
        if (!r) throw err;
        offline.add(page ? e.resultingClientId : e.clientId);
        return r;
      }
    })(),
  );
});
