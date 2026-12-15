const CACHE='obakenu-study-pwa-v17-1-tap-opening';
const FILES=['./','./index.html','./styles.css','./app.js','./manifest.webmanifest','./icons/icon-source.png','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png','./assets/home-hero.png','./assets/message-icon.png','./assets/opening.mp4','./content/catalog.json','./content/README.txt'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('obakenu-study-pwa-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}return res;}).catch(()=>caches.match('./index.html'))));});
