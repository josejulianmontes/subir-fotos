// Recibe las fotos compartidas desde la galería, las guarda y abre la app.
const DB = 'subir-fotos', STORE = 'pendientes';

function abrirDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, {autoIncrement: true});
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method === 'POST' && url.pathname.endsWith('/compartir')) {
    event.respondWith((async () => {
      const form = await event.request.formData();
      const fotos = form.getAll('fotos');
      const db = await abrirDB();
      await new Promise((res, rej) => {
        const tx = db.transaction(STORE, 'readwrite');
        fotos.forEach((f) => tx.objectStore(STORE).add({nombre: f.name, tipo: f.type, datos: f}));
        tx.oncomplete = res;
        tx.onerror = () => rej(tx.error);
      });
      return Response.redirect('./?compartido=1', 303);
    })());
  }
});
