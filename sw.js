const CACHE='obakenu-study-pwa-rika-v1-2-6';
const PREFIX='obakenu-study-pwa-';
const UPDATED=[
 './','./index.html',
 './styles.css?v=rika-v1.2.6',
 './app.js?v=rika-v1.2.6',
 './content/catalog.json?v=rika-v1.2.6',
 './assets/science16-q04-coil-from-pdf.png',
 './assets/science16-q04-compass-options-from-pdf.png',
 './assets/science17-q08-from-pdf.png'
];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const oldNames=(await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE);
  for(const oldName of oldNames){
   const oldCache=await caches.open(oldName);
   for(const request of await oldCache.keys()){
    if(await cache.match(request)) continue;
    const response=await oldCache.match(request);
    if(response) await cache.put(request,response);
   }
  }
  for(const url of UPDATED){
   const request=new Request(url,{cache:'reload'});
   const response=await fetch(request);
   if(!response.ok) throw new Error('更新ファイルを取得できません: '+url);
   await cache.put(request,response);
  }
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
   if(response.ok) await cache.put(event.request,response.clone());
   return response;
  }catch(error){
   const fallback=await cache.match('./index.html')||await cache.match('./');
   if(fallback) return fallback;
   throw error;
  }
 })());
});
