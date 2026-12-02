const CACHE='genius-kids-v10';
const ASSETS=['/','/index.html','/style.css','/app.js','/auth.js','/sync.js','/family-data.js','/experiments.json','/manifest.webmanifest','/assets/logo.png','/assets/workshop.webp','/assets/icon-192.png','/assets/icon-512.png','/assets/DMSans-Regular.ttf','/assets/DMSans-Bold.ttf'];
async function cacheApp() {
  const cache=await caches.open(CACHE);
  await cache.addAll(ASSETS);
  const catalog=await (await cache.match('/experiments.json')).json();
  const missionImages=catalog.flatMap(e=>e.referenceImage?['/assets/'+e.referenceImage]:[]);
  await cache.addAll(missionImages);
  await self.skipWaiting();
}
self.addEventListener('install',e=>e.waitUntil(cacheApp()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(new URL(e.request.url).pathname.match(/^\/api(?:\/|$)/)||e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const clone=r.clone();caches.open(CACHE).then(c=>c.put(e.request,clone))}return r}).catch(()=>caches.match(e.request).then(r=>r||(e.request.mode==='navigate'?caches.match('/index.html'):Response.error()))))});
