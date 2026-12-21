const CACHE='obakenu-study-pwa-v1-scroll-touch';
const PREFIX='obakenu-study-pwa-';
const UPDATED=[
 './','./index.html',
 './styles.css?v=V1-scroll-touch',
 './app.js?v=V1-scroll-touch',
 './content/catalog.json?v=kokugo1-10-v13',
 './assets/bone-original.png',
 './assets/opening.mp4',
 './assets/opening-poster.webp',
 './assets/bone-100-achievement.png'
];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await Promise.all(UPDATED.map(async url=>{
   try{
    const request=new Request(url,{cache:'reload'});
    const response=await fetch(request);
    if(response.ok) await cache.put(request,response);
   }catch(e){console.warn('precache skipped:',url,e);}
  }));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  await self.clients.claim();
  const names=await caches.keys();
  await Promise.all(names.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
 })());
});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET') return;
 const url=new URL(event.request.url);
 if(url.origin!==self.location.origin) return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const hit=await cache.match(event.request);
  if(hit) return hit;
  try{
   const response=await fetch(event.request);
   if(response.ok && /\\.(?:js|css|json|png|webp|mp4|svg|woff2?)$/i.test(url.pathname)){
    await cache.put(event.request,response.clone());
   }
   return response;
  }catch(error){
   const fallback=await cache.match('./index.html')||await cache.match('./');
   if(fallback) return fallback;
   throw error;
  }
 })());
});
