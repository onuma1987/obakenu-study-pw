const CACHE='obakenu-study-pwa-v7-9-rika14-electricity-resistance';
const PREFIX='obakenu-study-pwa-';
const UPDATED=[
 './','./index.html',
 './styles.css?v=7.10',
 './app.js?v=7.10',
 './content/catalog.json?v=obakenu-v7.10-rika14-electricity-resistance',
  './assets/rika03_q30_q31_source_graph.webp',
 './assets/rika05_q14_food_web.png',
 './assets/rika05_q15_co2_graph.png',
 './assets/rika05_q16_lever.png',
 './assets/rika05_q17_pulley.png',
 './assets/rika05_q18_wheel_axle.png',
 './assets/rika05_q28_neutralization_graph.png',
 './assets/rika05_q30_digestive_organs.png',
 './assets/rika05_q34_villi.png',
 './assets/rika05_q40_graphs_1to8.png',
 './assets/rika05_q44_experiments_venn.png',
 './assets/rika05_q51_digestive_path.png',
 './assets/rika05_q57_pulley_system.png',
 './assets/rika02_review_q2_fig1.webp',
 './assets/rika02_review_q5_fig2.webp',
 './assets/rika02_review_q6_fig3.webp',
 './assets/rika07_fire_extinguishing_ABC.webp',
 './assets/rika07_iron_oxidation_graph.webp',
 './assets/rika08_q02_series_springs.png',
 './assets/rika08_q05_q07_buoyancy.png',
 './assets/rika08_q08_brick_pressure.png',
 './assets/bone-original.png',
 './assets/math01-ratio-q26-source-figure.jpg',
 './assets/math09-page-p99.jpg',
 './assets/math09-page-p100.jpg',
 './assets/math09-page-p101.jpg',
 './assets/math09-page-p102.jpg',
 './assets/math09-page-p103.jpg',
 './assets/math09-page-p104.jpg',
 './assets/math09-page-p105.jpg',
 './assets/math09-page-p106.jpg',
 './assets/math09-page-p107.jpg',
 './assets/opening.mp4',
 './assets/opening-poster.webp',
 './assets/math03-page-p30.jpg',
 './assets/math03-page-p31.jpg',
 './assets/math03-page-p32.jpg',
 './assets/math03-page-p33.jpg',
 './assets/math03-page-p34.jpg',
 './assets/math03-page-p35.jpg',
 './assets/math03-page-p36.jpg',
 './assets/math03-page-p37.jpg',
 './assets/math03-page-p38.jpg',
 './assets/math03-page-p39.jpg',
 './assets/math03-page-p40.jpg',
 './assets/math03-page-p41.jpg',
 './assets/math02-ex2.jpg',
 './assets/math02-similar2.jpg',
 './assets/math02-ex3.jpg',
 './assets/math02-similar3.jpg',
 './assets/math02-ex5.jpg',
 './assets/math02-similar5.jpg',
 './assets/math02-similar7.jpg',
 './assets/math02-ex6.jpg',
 './assets/math02-similar6.jpg',
 './assets/math02-ex7.jpg',
 './assets/math02-basic26a.jpg',
 './assets/math02-basic26b.jpg',
 './assets/math02-basic27q2.jpg',
 './assets/math02-basic27q3.jpg',
 './assets/math02-basic27q4.jpg',
 './assets/math02-prac28q1.jpg',
 './assets/math02-prac28q2.jpg',
 './assets/math02-prac28q3.jpg',
 './assets/math02-prac29q4.jpg',
 './assets/math02-prac29q5.jpg',
 './assets/math02-prac29q6.jpg',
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
   if(response.ok && /\\.(?:js|css|json|png|jpg|jpeg|webp|mp4|svg|woff2?)$/i.test(url.pathname)){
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
