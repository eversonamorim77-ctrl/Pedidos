// Guarda a página no telefone para abrir sem internet.
// Abre na hora pela cópia guardada e busca a versão nova por trás (vale na próxima abertura).
const CACHE='lanchonete-v1';
const BASE=['./','index.html','manifest.json','icone-192.png','icone-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(BASE)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('lanchonete-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||(u.origin!==location.origin&&!/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return;
  const rede=fetch(e.request).then(async r=>{if(r.ok||r.type==='opaque'){const k=r.clone();const c=await caches.open(CACHE);await c.put(e.request,k)}return r});
  e.waitUntil(rede.catch(()=>{}));
  e.respondWith(caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:u.origin===location.origin})).then(r=>r||rede));
});
