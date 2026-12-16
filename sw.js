const CACHE='obakenu-study-pwa-rika-v1-1-1';
const PREFIX='obakenu-study-pwa-';
const UPDATED=[
 './styles.css?v=rika-v1.1',
 './content/catalog.json?v=rika-v1.1',
 './assets/science16-q01-from-pdf.png',
 './assets/science16-q02-from-pdf.png',
 './assets/science16-q03-from-pdf.png',
 './assets/science16-q04-from-pdf.png'
];

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const oldNames=(await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE);
  // 既存キャッシュから未変更ファイル（OP動画・BGM・ホーム画面素材等）を引き継ぐ。
  for(const oldName of oldNames){
   const oldCache=await caches.open(oldName);
   for(const request of await oldCache.keys()){
    if(await cache.match(request)) continue;
    const response=await oldCache.match(request);
    if(response) await cache.put(request,response);
   }
  }
  // 今回変更した教材データ・PDF切り出し図版・CSSだけを更新する。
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
const CACHE='obakenu-study-pwa-rika-v1-1';
const PREFIX='obakenu-study-pwa-';
const UPDATED=['./','./index.html','./styles.css?v=rika-v1.1','./app.js?v=rika-v1.1','./content/catalog.json?v=rika-v1.1'];

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const oldNames=(await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE);
  // Keep unchanged files from the previous release, including OP video, BGM, home images and icons.
  for(const oldName of oldNames){
   const oldCache=await caches.open(oldName);
   for(const request of await oldCache.keys()){
    if(await cache.match(request)) continue;
    const response=await oldCache.match(request);
    if(response) await cache.put(request,response);
   }
  }
  // Download only the changed application files and the refreshed app shell.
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
