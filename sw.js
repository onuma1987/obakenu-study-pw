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
const CACHE='obakenu-study-pwa-rika-v2';
const CACHE_PREFIX='obakenu-study-pwa-';

// 差分更新時は、変更したファイルだけをここに列挙する。
// URLは index.html などから実際に参照されるパスと完全一致させる。
// 例: './app.js?v=rika-v2', './content/catalog.json'
const UPDATED_FILES=[];

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    // 旧キャッシュを引き継ぎ、未変更の画像・動画などを再ダウンロードしない。
    const keys=await caches.keys();
    const oldCaches=keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE);
    for(const oldName of oldCaches){
      const oldCache=await caches.open(oldName);
      for(const request of await oldCache.keys()){
        if(await cache.match(request)) continue;
        const response=await oldCache.match(request);
        if(response) await cache.put(request,response);
      }
    }
    // 差分対象だけをネットワークから取得して新しいキャッシュへ反映する。
    for(const url of UPDATED_FILES){
      const request=new Request(url,{cache:'reload'});
      const response=await fetch(request);
      if(!response.ok) throw new Error(`差分ファイルを取得できません: ${url}`);
      await cache.put(url,response);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys
      .filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE)
      .map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET') return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin) return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const cached=await cache.match(event.request);
    if(cached) return cached;
    try{
      const response=await fetch(event.request);
      if(response.ok){
        await cache.put(event.request,response.clone());
      }
      return response;
    }catch(error){
      const fallback=await cache.match('./index.html');
      if(fallback) return fallback;
      throw error;
    }
  })());
});
