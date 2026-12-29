/* Palavra & Fé — funcionamento sem internet */
const SHELL_CACHE = 'pef-shell-v7';
const BIBLE_CACHE = 'pef-biblia-v1'; // o mesmo nome usado no app.js e no busca-worker.js
const CORE = ['./index.html', './styles.css', './app.js', './data/devocionais.json'];
const EXTRA = ['./busca-worker.js', './manifest.json', './icon-192.png', './icon-512.png', './hero.jpg'];
// Caches deste app (os de outros projetos no mesmo endereço não são tocados)
const OURS = /^(pef-|palavra-e-fe-)/;

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const shell = await caches.open(SHELL_CACHE);
    await shell.addAll(CORE.map(u => new Request(u, { cache: 'reload' }))); // obrigatórios
    await Promise.allSettled(EXTRA.map(u => shell.add(new Request(u, { cache: 'reload' }))));
    // Salmos já fica guardado; se falhar, não impede a instalação
    const bible = await caches.open(BIBLE_CACHE);
    const psalms = './texto/json/19-PSA.json';
    if (!(await bible.match(psalms))) await bible.add(psalms).catch(() => {});
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const names = await caches.keys();
    const bible = await caches.open(BIBLE_CACHE);
    for (const name of names.filter(n => OURS.test(n) && n !== SHELL_CACHE && n !== BIBLE_CACHE)) {
      // aproveita os livros que a versão anterior já tinha baixado
      const old = await caches.open(name);
      for (const req of await old.keys()) {
        if (req.url.startsWith(self.registration.scope + 'texto/json/')) {
          const res = await old.match(req);
          if (res) await bible.put(req, res);
        }
      }
      // apaga o cache antigo somente se era deste app
      const own = (await old.keys()).every(r => r.url.startsWith(self.registration.scope));
      if (own) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

async function bibleFirst(req) {
  const cache = await caches.open(BIBLE_CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone()).catch(() => {});
  return res;
}

// Tenta a internet (para pegar novidades); se demorar ou falhar, usa o que está guardado
async function freshFirst(req, key) {
  const cache = await caches.open(SHELL_CACHE);
  const network = fetch(req, { cache: 'no-cache' }).then(res => {
    if (res.ok) cache.put(key, res.clone()).catch(() => {});
    return res;
  });
  const saved = await cache.match(key, { ignoreSearch: true });
  if (!saved) return network;
  const timeout = new Promise(resolve => setTimeout(resolve, 3500, saved));
  return Promise.race([network.then(res => (res.ok ? res : saved)).catch(() => saved), timeout]);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = req.url;
  if (req.method !== 'GET' || !url.startsWith(self.registration.scope)) return;
  if (url.includes('/texto/json/')) { e.respondWith(bibleFirst(req)); return; }
  const path = url.slice(self.registration.scope.length).split(/[?#]/)[0];
  if (req.mode === 'navigate' && (path === '' || path === 'index.html')) { e.respondWith(freshFirst(req, './index.html')); return; }
  const known = [...CORE, ...EXTRA].map(u => u.slice(2));
  if (known.includes(path)) e.respondWith(freshFirst(req, './' + path));
});
