// Keep only the game shell and artwork offline. Stream the six movies on demand.
const CACHE='atg-v30-underground11';
const FILES=[
  "./",
  "./index.html",
  "./air.js?v=11",
  "./assets/chapters.webp",
  "./assets/copper.webp",
  "./assets/gt.webp",
  "./assets/hatch.webp",
  "./assets/horizon.webp",
  "./assets/sedan.webp",
  "./assets/tangerine.webp",
  "./assets/tar.jpg",
  "./assets/tower.webp",
  "./assets/windows.webp",
  "./assets/shops.webp",
  "./assets/traffic.webp",
  "./assets/maples.webp",
  "./audio.js?v=11",
  "./boot.js?v=11",
  "./career.js?v=11",
  "./cinema.js?v=11",
  "./content.js?v=11",
  "./cover.webp",
  "./crews.js?v=11",
  "./district.js?v=11",
  "./drive.js?v=11",
  "./fleet.js?v=11",
  "./game.js?v=11",
  "./golden.js?v=11b",
  "./harbour.css?v=11",
  "./harbour.js?v=11",
  "./hooks.js?v=11",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./key-logic.js?v=11",
  "./legacy.js?v=11",
  "./lite.js?v=11",
  "./look.js?v=11",
  "./manifest.webmanifest?v=11",
  "./meta.js?v=11",
  "./night.css?v=11",
  "./rush.js?v=11",
  "./rush3d.js?v=11",
  "./showroom.webp",
  "./skyline.js?v=11b",
  "./sponsors.js?v=11",
  "./sprint.js?v=11",
  "./studio.js?v=11",
  "./styles.css?v=11",
  "./thumbs.js?v=11",
  "./tour.js?v=11",
  "./tracks.js?v=11",
  "./underground.css?v=11",
  "./underground.js?v=11",
  "./viewer.js?v=11",
  "./visuals.js?v=11"
];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(FILES.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(/^atg-v[0-9]+(?:-gt|-underground[0-9]+)?$/.test(key)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope)||req.headers.has('range'))return;
 const path='./'+req.url.slice(self.registration.scope.length).split('?')[0];
 if(path!=='./'&&!FILES.some(file=>file.split('?')[0]===path))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const hit=await cache.match(req);
  if(hit&&req.mode!=='navigate')return hit;
  try{return await fetch(req)}
  catch{return hit||await cache.match(req,{ignoreSearch:true})||Response.error()}
 })());
});
