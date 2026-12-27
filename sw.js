const CACHE='obakenu-study-pwa-v1-6-rika05-diagram-fit-no-scroll';
const PREFIX='obakenu-study-pwa-';
const UPDATED=[
 './','./index.html',
 './styles.css?v=1.6',
 './app.js?v=1.6',
 './content/catalog.json?v=1.6-rika05-diagram-fit-no-scroll',
 './assets/rika02/q26-27_wheel_axis.png',
 './assets/rika02/q24-25_pulley_pair.png',
 './assets/rika02/q21-23_pulley_XY.png',
 './assets/rika03/p27_salt_liquid.png',
 './assets/rika03/p28_solution_colors.png',
 './assets/rika03/p29_indicators.png',
 './assets/rika03/p30_ph_scale.png',
 './assets/rika03/p30_electrolyte_table.png',
 './assets/rika03/p31_neutralization_experiment.png',
 './assets/rika03/p32_particle_model.png',
 './assets/rika03/p32_solid_mass_graph.png',
 './assets/rika03/p33_solid_mass_graph.png',
 './assets/rika03/p33_temperature_graph.png',
 './assets/rika03/p34_volume_ratio_graph.png',
 './assets/rika03/p34_solid_mass_example_graph.png',
 './assets/rika03/p35_summary_tables.png',
 './assets/rika03/p36_review_graph.png',
 './assets/rika05/p48_co2_graph.webp',
 './assets/rika05/p48_lever.webp',
 './assets/rika05/p48_light_graph.webp',
 './assets/rika05/p48_population_pyramid.webp',
 './assets/rika05/p48_pulley.webp',
 './assets/rika05/p48_pulley_wheel_axis.webp',
 './assets/rika05/p48_wheel_axis.webp',
 './assets/rika05/p49_digestive_organs.webp',
 './assets/rika05/p49_indicator_table.webp',
 './assets/rika05/p49_neutralization_graph.webp',
 './assets/rika05/p49_villi.webp',
 './assets/rika05/p50_eight_graphs.webp',
 './assets/rika05/p50_food_chain.webp',
 './assets/rika05/p51_venn.webp',
 './assets/rika05/p52_compound_pulley.webp',
 './assets/rika05/p52_digestive_path.webp',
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
