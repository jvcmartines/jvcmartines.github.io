// Deixa o OrçaFácil abrir mesmo sem internet (os dados já ficam no celular).
const CACHE = 'orcafacil-v1';
const BASICO = ['./', './index.html', './manifest.json', './icone-180.png', './icone-512.png', './icone.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASICO)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const pagina = req.mode === 'navigate';
  if (pagina) {
    // página: tenta a versão nova primeiro, cai na guardada se estiver sem internet
    e.respondWith(fetch(req).then(r => {
      const copia = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copia)); return r;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  // ícones e bibliotecas (PDF, planilha, fonte): usa o guardado e atualiza em segundo plano
  e.respondWith(caches.match(req).then(salvo => {
    const rede = fetch(req).then(r => {
      if (r.ok || r.type === 'opaque') { const copia = r.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
      return r;
    }).catch(() => salvo);
    return salvo || rede;
  }));
});
