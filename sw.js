// Guarda el juego en el celular para usarlo sin conexión.
// Una versión nueva se descarga aparte y espera hasta que la persona toca "actualizar".
importScripts('version.js');
const CAJA = 'estertor-' + self.ESTERTOR_VERSION;
const ARCHIVOS = ['./', 'index.html', 'style.css', 'version.js', 'data.js', 'art.js', 'fenira.js', 'audio.js', 'game.js', 'falo.js', 'denari.js', 'escenas.js', 'ossario.js', 'cerradura.js', 'app.js',
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

const LETRA = 'https://fonts.googleapis.com/css2?family=Share+Tech+Mono&display=swap';

// Guarda también la tipografía, para que se vea igual sin conexión. Si falla, se usa otra.
async function guardarLetra(caja) {
  try {
    const hoja = await fetch(LETRA);
    const css = await hoja.clone().text();
    await caja.put(LETRA, hoja);
    await caja.addAll([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]));
  } catch {}
}

self.addEventListener('install', ev => {
  // cache: 'reload' evita copiar archivos antiguos que el navegador aún tenga guardados.
  ev.waitUntil(caches.open(CAJA).then(async c => {
    await c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })));
    await guardarLetra(c);
  }));
});

self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('estertor-') && k !== CAJA).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('message', ev => {
  if (ev.data === 'activar') self.skipWaiting();
  if (ev.data === 'version' && ev.ports[0]) ev.ports[0].postMessage(self.ESTERTOR_VERSION);
});

// Primero la copia instalada; la red solo para lo que no esté guardado (la tipografía, la primera vez).
self.addEventListener('fetch', ev => {
  if (ev.request.method !== 'GET') return;
  ev.respondWith(caches.open(CAJA).then(async caja => {
    // Los archivos del juego se buscan sin los parámetros; la tipografía, con su dirección completa.
    const propio = new URL(ev.request.url).origin === self.location.origin;
    const guardado = await caja.match(ev.request, { ignoreSearch: propio, ignoreVary: true });
    if (guardado) return guardado;
    const res = await fetch(ev.request);
    if (res.ok || res.type === 'opaque') caja.put(ev.request, res.clone());
    return res;
  }));
});
